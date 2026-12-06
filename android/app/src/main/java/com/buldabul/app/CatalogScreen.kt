package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Sort
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.buldabul.app.ui.components.EmptyState
import com.buldabul.app.ui.components.ProductCard
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import kotlinx.coroutines.delay
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.launch
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CatalogScreen(
    category: String,
    onBack: () -> Unit,
    onProduct: (MarketplaceProduct) -> Unit,
    initialQuery: String = "",
    onLogin: () -> Unit = {}
) {
    var query by remember { mutableStateOf(initialQuery) }
    var sheet by remember { mutableStateOf<String?>(null) }
    var stockOnly by remember { mutableStateOf(false) }
    var sort by remember { mutableStateOf("Önerilen") }
    var products by remember { mutableStateOf<List<MarketplaceProduct>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var favoriteIds by remember { mutableStateOf(setOf<String>()) }

    LaunchedEffect(Unit) {
        try {
            favoriteIds = withContext(Dispatchers.IO) { MarketplaceRepository.favorites(context).map { it.id }.toSet() }
        } catch (_: Exception) {
            favoriteIds = emptySet()
        }
    }
    LaunchedEffect(category, query) {
        loading = true
        error = false
        delay(260)
        try {
            val collection = query.trim().lowercase(Locale("tr", "TR"))
            val isCollection = collection in setOf("yeni gelenler", "çok satanlar", "indirimdekiler")
            val result = MarketplaceRepository.products(if (isCollection) "" else query)
            products = result.filter { item ->
                (category.isBlank() || item.categoryNames.any { it.contains(category, ignoreCase = true) } || item.name.contains(category, ignoreCase = true)) &&
                    (collection != "indirimdekiler" || (item.oldPriceKurus ?: 0) > item.priceKurus)
            }
        } catch (_: Exception) {
            error = true
            products = emptyList()
        } finally {
            loading = false
        }
    }

    val visible = remember(products, stockOnly, sort) {
        var result = products.filter { !stockOnly || it.stock > 0 }
        result = when (sort) {
            "Fiyat: Düşükten Yükseğe" -> result.sortedBy { it.priceKurus }
            "Fiyat: Yüksekten Düşüğe" -> result.sortedByDescending { it.priceKurus }
            "En Yeni" -> result.asReversed()
            else -> result
        }
        result
    }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.surface,
        topBar = {
            TopAppBar(
                title = { Text(category.ifBlank { "Arama Sonuçları" }, style = MaterialTheme.typography.headlineSmall, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.surface)
            )
        }
    ) { pad ->
        Column(Modifier.fillMaxSize().padding(pad).background(MaterialTheme.buldabulColors.surface)) {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp).height(54.dp),
                placeholder = { Text("Ürün veya marka ara", style = MaterialTheme.typography.bodyMedium) },
                leadingIcon = { Icon(Icons.Default.Search, null, tint = MaterialTheme.buldabulColors.inkSecondary) },
                singleLine = true,
                shape = MaterialTheme.buldabulShapes.pill,
                keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(imeAction = ImeAction.Search),
                colors = OutlinedTextFieldDefaults.colors(
                    unfocusedBorderColor = Color.Transparent,
                    focusedBorderColor = MaterialTheme.buldabulColors.brand,
                    unfocusedContainerColor = MaterialTheme.buldabulColors.surfaceMuted,
                    focusedContainerColor = MaterialTheme.buldabulColors.surfaceMuted
                )
            )
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                CatalogChip("Filtrele", Icons.Default.FilterList, Modifier.weight(1f)) { sheet = "Filtrele" }
                CatalogChip(sort, Icons.Default.Sort, Modifier.weight(1f)) { sheet = "Sırala" }
            }
            Text(
                if (loading) "Ürünler hazırlanıyor" else "${visible.size} ürün",
                Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
                color = MaterialTheme.buldabulColors.inkSecondary,
                style = MaterialTheme.typography.labelMedium
            )
            when {
                loading -> LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalArrangement = Arrangement.spacedBy(20.dp)
                ) {
                    items(6) {
                        Column {
                            Box(Modifier.fillMaxWidth().aspectRatio(4f / 5f).background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.card))
                            Spacer(Modifier.height(8.dp))
                            Box(Modifier.fillMaxWidth(.6f).height(11.dp).background(MaterialTheme.buldabulColors.surfaceMuted, CircleShape))
                            Spacer(Modifier.height(8.dp))
                            Box(Modifier.fillMaxWidth().height(14.dp).background(MaterialTheme.buldabulColors.surfaceMuted, CircleShape))
                        }
                    }
                }
                error -> Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.Center) {
                    EmptyState("Ürünler yüklenemedi", "Bağlantını kontrol edip yeniden deneyebilirsin.", "Yeniden dene", onClick = { query += " "; query = query.trim() })
                }
                visible.isEmpty() -> Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.Center) {
                    EmptyState("Ürün bulunamadı", "Aramanı veya filtrelerini değiştirerek tekrar deneyebilirsin.", "Filtreleri temizle", onClick = { stockOnly = false; sort = "Önerilen"; query = "" })
                }
                else -> LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalArrangement = Arrangement.spacedBy(22.dp)
                ) {
                    items(visible, key = { it.id }, contentType = { "catalog-product" }) { item ->
                        ProductCard(
                            product = item,
                            isFavorite = favoriteIds.contains(item.id),
                            onClick = { onProduct(item) },
                            onFavorite = {
                                scope.launch {
                                    try {
                                        withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, item.id) }
                                        favoriteIds = if (favoriteIds.contains(item.id)) favoriteIds - item.id else favoriteIds + item.id
                                    } catch (_: Exception) {
                                        onLogin()
                                    }
                                }
                            },
                            onAdd = { onProduct(item) }
                        )
                    }
                }
            }
        }
    }

    if (sheet != null) {
        ModalBottomSheet(
            onDismissRequest = { sheet = null },
            containerColor = MaterialTheme.buldabulColors.surface,
            shape = MaterialTheme.buldabulShapes.sheet,
            scrimColor = Color.Black.copy(alpha = .4f),
            dragHandle = { Box(Modifier.padding(top = 12.dp, bottom = 8.dp).width(36.dp).height(4.dp).background(Color(0xFFD9D9E0), CircleShape)) }
        ) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(sheet ?: "", style = MaterialTheme.typography.headlineSmall)
                if (sheet == "Filtrele") {
                    Row(
                        Modifier.fillMaxWidth().background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.large)
                            .clickable { stockOnly = !stockOnly }.padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Stokta olanlar", Modifier.weight(1f), color = MaterialTheme.buldabulColors.ink)
                        Box(Modifier.width(42.dp).height(24.dp).background(if (stockOnly) MaterialTheme.buldabulColors.brand else MaterialTheme.buldabulColors.line, CircleShape).padding(3.dp), contentAlignment = if (stockOnly) Alignment.CenterEnd else Alignment.CenterStart) {
                            Box(Modifier.size(18.dp).background(Color.White, CircleShape))
                        }
                    }
                    com.buldabul.app.ui.components.AppButton("Sonuçları göster", onClick = { sheet = null }, modifier = Modifier.fillMaxWidth())
                } else {
                    listOf("Önerilen", "En Yeni", "Fiyat: Düşükten Yükseğe", "Fiyat: Yüksekten Düşüğe").forEach { option ->
                        Text(
                            option,
                            Modifier.fillMaxWidth().clickable { sort = option; sheet = null }.padding(vertical = 12.dp),
                            color = if (sort == option) MaterialTheme.buldabulColors.brandInk else MaterialTheme.buldabulColors.ink
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CatalogChip(label: String, icon: androidx.compose.ui.graphics.vector.ImageVector, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Surface(
        modifier = modifier.height(38.dp).clickable(onClick = onClick),
        color = MaterialTheme.buldabulColors.surfaceMuted,
        shape = MaterialTheme.buldabulShapes.pill
    ) {
        Row(Modifier.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
            Icon(icon, null, tint = MaterialTheme.buldabulColors.inkSecondary, modifier = Modifier.size(17.dp))
            Spacer(Modifier.width(6.dp))
            Text(label, color = MaterialTheme.buldabulColors.ink, style = MaterialTheme.typography.labelMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}
