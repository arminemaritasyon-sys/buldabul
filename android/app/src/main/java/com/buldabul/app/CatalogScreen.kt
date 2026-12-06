package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Sort
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import kotlinx.coroutines.delay
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.launch
import androidx.compose.runtime.rememberCoroutineScope
import java.text.NumberFormat
import java.util.Locale

private val CatalogOrange = Color(0xFFF27A1A)
private fun catalogMoney(kurus: Int): String = NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(kurus / 100.0)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CatalogScreen(category: String, onBack: () -> Unit, onProduct: (MarketplaceProduct) -> Unit, initialQuery: String = "", onLogin: () -> Unit = {}) {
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
        try { favoriteIds = withContext(Dispatchers.IO) { MarketplaceRepository.favorites(context).map { it.id }.toSet() } } catch (_: Exception) { favoriteIds = emptySet() }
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
            loading = false
        } catch (_: Exception) {
            error = true
            products = emptyList()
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
        containerColor = Color(0xFFF5F5F5),
        topBar = {
            TopAppBar(
                title = { Text(category.ifBlank { "Arama Sonuçları" }, fontWeight = FontWeight.SemiBold, fontSize = 17.sp, color = Color(0xFF222222)) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        }
    ) { pad ->
        Column(Modifier.fillMaxSize().padding(pad)) {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth().background(Color.White).padding(horizontal = 12.dp, vertical = 8.dp),
                placeholder = { Text("Ürün veya marka ara", fontSize = 13.sp) },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(24.dp),
                colors = OutlinedTextFieldDefaults.colors(unfocusedBorderColor = Color(0xFFE7E7E7), focusedBorderColor = Color(0xFFCCCCCC), unfocusedContainerColor = Color(0xFFFAFAFA), focusedContainerColor = Color.White)
            )
            Row(Modifier.fillMaxWidth().background(Color.White).padding(horizontal = 12.dp, vertical = 7.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { sheet = "Filtrele" }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(8.dp)) {
                    Icon(Icons.Default.FilterList, null); Spacer(Modifier.width(5.dp)); Text("Filtrele", fontSize = 12.sp)
                }
                OutlinedButton(onClick = { sheet = "Sırala" }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(8.dp)) {
                    Icon(Icons.Default.Sort, null); Spacer(Modifier.width(5.dp)); Text(sort, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
            Text(if (loading) "Ürünler yükleniyor…" else "${visible.size} ürün listeleniyor", Modifier.padding(horizontal = 14.dp, vertical = 9.dp), color = Color.Gray, style = MaterialTheme.typography.labelMedium)
            when {
                loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = CatalogOrange) }
                error -> Column(Modifier.fillMaxSize().padding(28.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Ürünler şu anda yüklenemiyor.", color = Color(0xFF555555))
                    TextButton(onClick = { query = query + " " ; query = query.trim() }) { Text("Yeniden dene", color = CatalogOrange) }
                }
                visible.isEmpty() -> Box(Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) { Text("Bu kategoride yayınlanmış ürün bulunamadı.", color = Color.Gray) }
                else -> LazyVerticalGrid(columns = GridCells.Fixed(2), modifier = Modifier.fillMaxSize(), contentPadding = PaddingValues(10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(visible, key = { it.id }) { item ->
                        Surface(color = Color.White, shape = RoundedCornerShape(8.dp), modifier = Modifier.clickable { onProduct(item) }) {
                            Column {
                                Box(Modifier.fillMaxWidth().height(190.dp).background(Color(0xFFF1F1F1))) {
                                    AsyncImage(model = item.imageUrl, contentDescription = item.name, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                                    if (item.verified) Text("DOĞRULANMIŞ MAĞAZA", Modifier.align(Alignment.TopStart).padding(7.dp).background(Color.White.copy(alpha = .95f), RoundedCornerShape(4.dp)).padding(horizontal = 6.dp, vertical = 4.dp), color = CatalogOrange, fontSize = 8.sp, fontWeight = FontWeight.Bold)
                                    IconButton(onClick = {
                                        scope.launch {
                                            try {
                                                withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, item.id) }
                                                favoriteIds = if (favoriteIds.contains(item.id)) favoriteIds - item.id else favoriteIds + item.id
                                            } catch (_: Exception) { onLogin() }
                                        }
                                    }, modifier = Modifier.align(Alignment.TopEnd).padding(5.dp).size(34.dp).background(Color.White.copy(alpha = .95f), CircleShape)) {
                                        Icon(if (favoriteIds.contains(item.id)) Icons.Default.Favorite else Icons.Default.FavoriteBorder, null, tint = if (favoriteIds.contains(item.id)) CatalogOrange else Color(0xFF252525), modifier = Modifier.size(18.dp))
                                    }
                                }
                                Column(Modifier.padding(10.dp)) {
                                    Text(item.brand, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF252525), maxLines = 1)
                                    Text(item.name, fontSize = 11.sp, color = Color(0xFF555555), maxLines = 2, minLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 3.dp))
                                    Text(catalogMoney(item.priceKurus), color = CatalogOrange, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, modifier = Modifier.padding(top = 5.dp))
                                    Text("Ürünü İncele", color = CatalogOrange, fontSize = 10.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 7.dp))
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (sheet != null) ModalBottomSheet(onDismissRequest = { sheet = null }, containerColor = Color.White) {
        Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(sheet!!, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            if (sheet == "Filtrele") {
                Row(verticalAlignment = Alignment.CenterVertically) { Text("Stokta olanlar", Modifier.weight(1f)); Switch(stockOnly, { stockOnly = it }) }
                Button(onClick = { sheet = null }, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = CatalogOrange)) { Text("Sonuçları göster") }
            } else listOf("Önerilen", "En Yeni", "Fiyat: Düşükten Yükseğe", "Fiyat: Yüksekten Düşüğe").forEach {
                TextButton(onClick = { sort = it; sheet = null }) { Text(it, color = Color(0xFF333333)) }
            }
        }
    }
}
