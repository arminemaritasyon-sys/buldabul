package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.platform.LocalContext
import com.buldabul.app.ui.components.EmptyState
import com.buldabul.app.ui.components.ProductCard
import com.buldabul.app.ui.components.StoreAvatar
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import com.buldabul.app.util.displayHandle
import com.buldabul.app.util.displayStoreName
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StoreScreen(handle: String, onBack: () -> Unit, onProduct: (MarketplaceProduct) -> Unit, onDiscover: () -> Unit = {}) {
    var store by remember { mutableStateOf<MarketplaceStore?>(null) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf(false) }
    var videos by remember { mutableStateOf<List<MarketplaceVideo>>(emptyList()) }
    var selectedTab by remember { mutableStateOf("Ürünler") }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var favoriteIds by remember { mutableStateOf(setOf<String>()) }
    LaunchedEffect(handle) {
        try { favoriteIds = withContext(Dispatchers.IO) { MarketplaceRepository.favorites(context).map { it.id }.toSet() } }
        catch (_: Exception) { favoriteIds = emptySet() }
    }

    LaunchedEffect(handle) {
        loading = true
        error = false
        try {
            store = withContext(Dispatchers.IO) { MarketplaceRepository.store(handle) }
            videos = withContext(Dispatchers.IO) { MarketplaceRepository.videos().filter { it.handle == handle } }
        } catch (_: Exception) {
            error = true
            store = null
        } finally {
            loading = false
        }
    }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.surface,
        topBar = {
            TopAppBar(
                title = { Text(displayStoreName(store?.name), style = MaterialTheme.typography.titleLarge, maxLines = 1) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.surface)
            )
        }
    ) { pad ->
        when {
            loading -> Column(Modifier.fillMaxSize().padding(pad).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Box(Modifier.fillMaxWidth().height(120.dp).clip(MaterialTheme.buldabulShapes.large).background(MaterialTheme.buldabulColors.surfaceMuted))
                Box(Modifier.size(72.dp).clip(CircleShape).background(MaterialTheme.buldabulColors.surfaceMuted))
                repeat(3) { Box(Modifier.fillMaxWidth().height(14.dp).clip(CircleShape).background(MaterialTheme.buldabulColors.surfaceMuted)) }
            }
            error || store == null -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Mağaza bilgileri yüklenemedi", "Biraz sonra tekrar deneyebilirsin.", "Geri dön", onBack)
            }
            else -> {
                val currentStore = store!!
                val storeName = displayStoreName(currentStore.name)
                LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    modifier = Modifier.fillMaxSize().padding(pad),
                    contentPadding = PaddingValues(bottom = 24.dp),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalArrangement = Arrangement.spacedBy(18.dp)
                ) {
                    item(span = { GridItemSpan(maxLineSpan) }) {
                        Column(Modifier.fillMaxWidth()) {
                            Box(Modifier.fillMaxWidth().height(132.dp).background(MaterialTheme.buldabulColors.surfaceMuted)) {
                                if (currentStore.cover.isNotBlank()) {
                                    AsyncImage(model = currentStore.cover, contentDescription = null, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                                }
                            }
                            Column(
                                Modifier.fillMaxWidth().offset(y = (-22).dp).clip(MaterialTheme.buldabulShapes.hero)
                                    .background(MaterialTheme.buldabulColors.surface).padding(horizontal = 18.dp, vertical = 16.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    StoreAvatar(storeName, currentStore.avatar, size = 72.dp)
                                    Column(Modifier.weight(1f).padding(start = 12.dp)) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Text(storeName, style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.buldabulColors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                            if (currentStore.verified) Icon(Icons.Default.Verified, null, tint = MaterialTheme.buldabulColors.brand, modifier = Modifier.padding(start = 4.dp).size(16.dp))
                                        }
                                        displayHandle(currentStore.handle)?.let {
                                            Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
                                        }
                                    }
                                }
                                Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                                    StoreStat(currentStore.productCount.toString(), "Ürün")
                                    StoreStat(currentStore.videoCount.toString(), "Video")
                                }
                                if (currentStore.bio.isNotBlank()) {
                                    Text(currentStore.bio, Modifier.padding(top = 12.dp), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.buldabulColors.inkSecondary, maxLines = 3, overflow = TextOverflow.Ellipsis)
                                }
                                Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                                    listOf("Ürünler", "Videolar").forEach { tab ->
                                        Column(Modifier.clickable { selectedTab = tab }.padding(vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                            Text(tab, color = if (selectedTab == tab) MaterialTheme.buldabulColors.brandInk else MaterialTheme.buldabulColors.inkSecondary, style = MaterialTheme.typography.titleMedium)
                                            Spacer(Modifier.height(7.dp))
                                            Box(Modifier.width(34.dp).height(2.dp).clip(CircleShape).background(if (selectedTab == tab) MaterialTheme.buldabulColors.brand else Color.Transparent))
                                        }
                                    }
                                }
                            }
                        }
                    }
                    if (selectedTab == "Ürünler") {
                        items(currentStore.products, key = { it.id }, contentType = { "store-product" }) { product ->
                            ProductCard(
                                product = product,
                                isFavorite = favoriteIds.contains(product.id),
                                onClick = { onProduct(product) },
                                onFavorite = {
                                    scope.launch {
                                        try {
                                            withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, product.id) }
                                            favoriteIds = if (favoriteIds.contains(product.id)) favoriteIds - product.id else favoriteIds + product.id
                                        } catch (_: Exception) { }
                                    }
                                },
                                onAdd = { onProduct(product) },
                                modifier = Modifier.padding(horizontal = 2.dp)
                            )
                        }
                    }
                    if (selectedTab == "Ürünler" && currentStore.products.isEmpty()) {
                        item(span = { GridItemSpan(maxLineSpan) }) {
                            EmptyState("Henüz ürün yok", "Bu mağaza yayınladığı ürünleri burada gösterecek.")
                        }
                    }
                    if (selectedTab == "Videolar") {
                        items(videos, key = { it.id }, contentType = { "store-video" }) { video ->
                            Column(Modifier.padding(horizontal = 2.dp).clip(MaterialTheme.buldabulShapes.card).background(MaterialTheme.buldabulColors.surfaceMuted).clickable { onDiscover() }) {
                                AsyncImage(model = video.posterUrl, contentDescription = video.caption, modifier = Modifier.fillMaxWidth().aspectRatio(9f / 16f), contentScale = ContentScale.Crop)
                                Text(video.caption, Modifier.padding(9.dp), style = MaterialTheme.typography.bodySmall, maxLines = 2, color = MaterialTheme.buldabulColors.inkSecondary)
                            }
                        }
                    }
                    if (selectedTab == "Videolar" && videos.isEmpty()) {
                        item(span = { GridItemSpan(maxLineSpan) }) {
                            EmptyState("Henüz video yok", "Mağazanın yayınladığı videolar burada görünecek.")
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun StoreStat(value: String, label: String) {
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(value, color = MaterialTheme.buldabulColors.ink, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        Text(label, color = MaterialTheme.buldabulColors.inkTertiary, style = MaterialTheme.typography.labelSmall)
    }
}
