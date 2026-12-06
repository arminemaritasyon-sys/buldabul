package com.buldabul.app

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

private val Orange = Color(0xFFF27A1A)
private val Ink = Color(0xFF252525)
private val categories = listOf("Kadın","Erkek","Anne & Çocuk","Ev & Yaşam","Süpermarket","Kozmetik","Ayakkabı & Çanta","Elektronik","Spor & Outdoor","Saat & Aksesuar")
private val categoryStripNames = listOf("Kadın","Erkek","Çocuk","Ev","Elektronik","Kozmetik","Spor","Aksesuar","Süpermarket","Yeni Gelenler","Çok Satanlar","İndirimdekiler")
private val categoryImages = listOf(
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=160",
    "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=160",
    "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=160",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=160",
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=160",
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=160",
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=160",
    "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=160",
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=160",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=160",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=160",
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=160"
)


@Composable
fun HomeScreen() {
    var selected by remember { mutableStateOf("Ana Sayfa") }
    var selectedProduct by remember { mutableStateOf<MarketplaceProduct?>(null) }
    var selectedStoreHandle by remember { mutableStateOf("") }
    BackHandler(enabled = selected != "Ana Sayfa") {
        selected = when (selected) { "Mağaza" -> "Ürün"; "Ürün" -> "Ana Sayfa"; else -> "Ana Sayfa" }
    }
    Column(Modifier.fillMaxSize()) {
        Box(Modifier.weight(1f)) {
            when (selected) {
                "Keşfet" -> DiscoverScreen(onProduct = { product -> selectedProduct = product; selected = "Ürün" }, onLogin = { selected = "Hesabım" })
                "Sepet" -> CartScreen(onBack = { selected = "Ana Sayfa" }, onLogin = { selected = "Hesabım" })
                "Favoriler" -> FavoritesScreen(onBack = { selected = "Ana Sayfa" }, onProduct = { selectedProduct = it; selected = "Ürün" }, onLogin = { selected = "Hesabım" })
                "Hesabım" -> AccountScreen(onBack = { selected = "Ana Sayfa" })
                "Mağaza" -> StoreScreen(handle = selectedStoreHandle, onBack = { selected = "Ürün" }, onProduct = { selectedProduct = it; selected = "Ürün" }, onDiscover = { selected = "Keşfet" })
                "Ürün" -> selectedProduct?.let { ProductDetailScreen(product = it, onBack = { selected = "Ana Sayfa" }, onCart = { selected = "Sepet" }, onLogin = { selected = "Hesabım" }, onStore = { selectedStoreHandle = it.sellerHandle; selected = "Mağaza" }) }
                    ?: SimpleDestination("Ürün", "Ürün bilgisi yüklenemedi.", onBack = { selected = "Ana Sayfa" })
                else -> when {
                    selected.startsWith("Mağaza:") -> { selectedStoreHandle = selected.removePrefix("Mağaza:"); StoreScreen(handle = selectedStoreHandle, onBack = { selected = "Ana Sayfa" }, onProduct = { selectedProduct = it; selected = "Ürün" }) }
                    selected.startsWith("Ara:") -> CatalogScreen("", onBack = { selected = "Ana Sayfa" }, onProduct = { selectedProduct = it; selected = "Ürün" }, initialQuery = selected.removePrefix("Ara:"), onLogin = { selected = "Hesabım" })
                    categories.contains(selected) -> CatalogScreen(selected, onBack = { selected = "Ana Sayfa" }, onProduct = { selectedProduct = it; selected = "Ürün" }, onLogin = { selected = "Hesabım" })
                    else -> HomeMainContent(
                        onNavigate = { selected = it },
                        onProduct = { selectedProduct = it; selected = "Ürün" }
                    )
                }
            }
        }
        Box(Modifier.fillMaxWidth().background(Color(0xFFF5F5F5)).padding(horizontal = 18.dp, vertical = 8.dp), contentAlignment = Alignment.Center) {
            Surface(modifier = Modifier.widthIn(max = 420.dp).fillMaxWidth(), shape = RoundedCornerShape(22.dp), color = Color.White.copy(alpha = .96f), shadowElevation = 12.dp) {
                Row(Modifier.padding(5.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                    val tabs = listOf("Ana Sayfa", "Keşfet", "Favoriler", "Sepet", "Hesabım")
                    val icons = listOf(Icons.Default.Home, Icons.Default.Explore, Icons.Default.FavoriteBorder, Icons.Default.ShoppingCart, Icons.Default.PersonOutline)
                    tabs.forEachIndexed { i, tab ->
                        Column(
                            Modifier.weight(1f).clip(RoundedCornerShape(15.dp))
                                .background(if (selected == tab) Color(0xFFF1F1F1) else Color.Transparent)
                                .clickable { selected = tab }.padding(vertical = 7.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Icon(icons[i], contentDescription = tab, tint = if (selected == tab) Orange else Ink, modifier = Modifier.size(21.dp))
                            Text(tab, fontSize = 8.sp, lineHeight = 10.sp, fontWeight = FontWeight.Bold, color = if (selected == tab) Orange else Ink)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SimpleDestination(title: String, subtitle: String, onBack: () -> Unit) {
    Column(Modifier.fillMaxSize().background(Color(0xFFF5F5F5)).padding(22.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
        Text(title, fontSize = 26.sp, fontWeight = FontWeight.Bold, color = Ink)
        Text(subtitle, Modifier.padding(top = 10.dp, bottom = 24.dp), color = Color.Gray)
        Button(onClick = onBack, colors = ButtonDefaults.buttonColors(containerColor = Orange)) { Text("Ana sayfaya dön") }
    }
}

@Composable
private fun HomeMainContent(onNavigate: (String) -> Unit, onProduct: (MarketplaceProduct) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var query by remember { mutableStateOf("") }
    var cartCount by remember { mutableIntStateOf(0) }
    var liveProducts by remember { mutableStateOf<List<MarketplaceProduct>>(emptyList()) }
    var liveVideos by remember { mutableStateOf<List<MarketplaceVideo>>(emptyList()) }
    var liveStores by remember { mutableStateOf<List<MarketplaceStore>>(emptyList())}
    var productsLoading by remember { mutableStateOf(true) }
    var favoriteIds by remember { mutableStateOf(setOf<String>()) }

    LaunchedEffect(Unit) {
        try {
            val results = withContext(Dispatchers.IO) { MarketplaceRepository.products() }
            liveProducts = results
        } catch (_: Exception) { liveProducts = emptyList() }
        try { liveVideos = withContext(Dispatchers.IO) { MarketplaceRepository.videos() } } catch (_: Exception) { liveVideos = emptyList() }
        try { liveStores = withContext(Dispatchers.IO) { MarketplaceRepository.stores() } } catch (_: Exception) { liveStores = emptyList() }
        try {
            val favorites = withContext(Dispatchers.IO) { MarketplaceRepository.favorites(context) }
            favoriteIds = favorites.map { it.id }.toSet()
        } catch (_: Exception) { }
        try {
            cartCount = withContext(Dispatchers.IO) { MarketplaceRepository.cart(context).sumOf { it.quantity } }
        } catch (_: Exception) { cartCount = 0 }
        productsLoading = false
    }

    val deals = remember(liveProducts) { liveProducts.filter { (it.oldPriceKurus ?: 0) > it.priceKurus } }
    val bestSellers = remember(liveProducts) { liveProducts }
    val newest = remember(liveProducts) { liveProducts }

    Column(Modifier.fillMaxSize().background(Color(0xFFF5F5F5))) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            Box(Modifier.fillMaxWidth().background(Orange).padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
                Text("Bugün 14:00'a kadar verilen siparişler aynı gün kargoda", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Medium)
            }
            Row(Modifier.fillMaxWidth().background(Color.White).padding(horizontal = 16.dp, vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Buldabul", color = Color(0xFF111111), fontSize = 30.sp, fontWeight = FontWeight.Normal, letterSpacing = (-1.8).sp)
                Spacer(Modifier.weight(1f))
                IconButton(onClick = { onNavigate("Hesabım") }) { Icon(Icons.Default.PersonOutline, contentDescription = "Hesabım", tint = Ink) }
                IconButton(onClick = { onNavigate("Favoriler") }) { Icon(Icons.Default.FavoriteBorder, contentDescription = "Favoriler", tint = Ink) }
                BadgedBox(badge = { if (cartCount > 0) Badge { Text(cartCount.toString()) } }) {
                    IconButton(onClick = { onNavigate("Sepet") }) { Icon(Icons.Default.ShoppingCart, contentDescription = "Sepet", tint = Ink) }
                }
            }
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth().background(Color.White).padding(horizontal = 14.dp, vertical = 8.dp),
                placeholder = { Text("Ürün, marka veya içerik üreticisi ara", fontSize = 12.sp) },
                leadingIcon = { Icon(Icons.Default.Search, null) },
                trailingIcon = { IconButton(onClick = { if (query.isNotBlank()) onNavigate("Ara:" + query.trim()) }) { Icon(Icons.Default.Search, null, tint = Orange) } },
                singleLine = true,
                shape = RoundedCornerShape(28.dp),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                keyboardActions = KeyboardActions(onSearch = { if (query.isNotBlank()) onNavigate("Ara:" + query.trim()) }),
                colors = OutlinedTextFieldDefaults.colors(unfocusedBorderColor = Color(0xFFE8E8E8), focusedBorderColor = Orange, unfocusedContainerColor = Color(0xFFFAFAFA), focusedContainerColor = Color.White)
            )

            SectionHeading("Kategorileri Keşfet", "Tümünü Gör", onMore = { onNavigate("Ara:") })
            LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(15.dp)) {
                items(categoryStripNames.indices.toList()) { index ->
                    val label = categoryStripNames[index]
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.width(68.dp).clickable {
                        val destination = when (label) {
                            "Çocuk" -> "Anne & Çocuk"
                            "Ev" -> "Ev & Yaşam"
                            "Spor" -> "Spor & Outdoor"
                            "Aksesuar" -> "Saat & Aksesuar"
                            "Yeni Gelenler", "Çok Satanlar", "İndirimdekiler" -> "Ara:" + label
                            else -> label
                        }
                        onNavigate(destination)
                    }) {
                        AsyncImage(model = categoryImages[index], contentDescription = label, modifier = Modifier.size(62.dp).clip(CircleShape), contentScale = ContentScale.Crop)
                        Spacer(Modifier.height(6.dp))
                        Text(label, fontSize = 10.sp, fontWeight = FontWeight.SemiBold, color = Ink, maxLines = 1)
                    }
                }
            }

            if (liveVideos.isNotEmpty()) {
                SectionHeading("Keşfet", "Videoları Gör", onMore = { onNavigate("Keşfet") })
                LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(liveVideos.take(8), key = { it.id }) { video ->
                        Box(Modifier.width(125.dp).height(190.dp).clip(RoundedCornerShape(10.dp)).background(Color.Black).clickable { onNavigate("Keşfet") }) {
                            if (video.posterUrl.isNotBlank()) AsyncImage(model = video.posterUrl, contentDescription = video.caption, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                            Text("@"+video.handle, Modifier.align(Alignment.BottomStart).padding(9.dp), color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                            Icon(Icons.Default.PlayArrow, null, Modifier.align(Alignment.Center), tint = Color.White)
                        }
                    }
                }
            }

            if (deals.isNotEmpty()) {
                SectionHeading("Günün Fırsatları", "Tüm Fırsatlar", onMore = { onNavigate("Ara:İndirimdekiler") })
                ProductRow(deals, favoriteIds, onFavorite = { p ->
                    scope.launch {
                        try { withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, p.id) }; favoriteIds = if (favoriteIds.contains(p.id)) favoriteIds - p.id else favoriteIds + p.id }
                        catch (_: Exception) { onNavigate("Hesabım") }
                    }
                }, onProduct = onProduct)
            }

            if (productsLoading) {
                Box(Modifier.fillMaxWidth().height(100.dp), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Orange) }
            } else if (liveProducts.isEmpty()) {
                Text("Şu anda yayınlanmış ürün bulunmuyor.", Modifier.padding(horizontal = 14.dp, vertical = 12.dp), fontSize = 12.sp, color = Color.Gray)
            } else {
                SectionHeading("Sana Özel Önerilenler", "Tüm Ürünler", onMore = { onNavigate("Ara:") })
                ProductRow(liveProducts, favoriteIds, onFavorite = { p ->
                    scope.launch {
                        try { withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, p.id) }; favoriteIds = if (favoriteIds.contains(p.id)) favoriteIds - p.id else favoriteIds + p.id }
                        catch (_: Exception) { onNavigate("Hesabım") }
                    }
                }, onProduct = onProduct)

                SectionHeading("Çok Satanlar", "Hepsini Gör", onMore = { onNavigate("Ara:Çok Satanlar") })
                ProductRow(bestSellers, favoriteIds, onFavorite = { p ->
                    scope.launch {
                        try { withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, p.id) }; favoriteIds = if (favoriteIds.contains(p.id)) favoriteIds - p.id else favoriteIds + p.id }
                        catch (_: Exception) { onNavigate("Hesabım") }
                    }
                }, onProduct = onProduct)

                SectionHeading("Yeni Gelenler", "Hepsini Gör", onMore = { onNavigate("Ara:Yeni Gelenler") })
                ProductRow(newest, favoriteIds, onFavorite = { p ->
                    scope.launch {
                        try { withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, p.id) }; favoriteIds = if (favoriteIds.contains(p.id)) favoriteIds - p.id else favoriteIds + p.id }
                        catch (_: Exception) { onNavigate("Hesabım") }
                    }
                }, onProduct = onProduct)
            }

            if (liveStores.isNotEmpty()) {
                SectionHeading("Takip Etmen Gereken İçerik Üreticileri", "Hepsini Gör", onMore = { onNavigate("Keşfet") })
                LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(liveStores, key = { it.id }) { store ->
                        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.width(78.dp).clickable { onNavigate("Mağaza:" + store.handle) }) {
                            AsyncImage(model = store.avatar, contentDescription = store.name, modifier = Modifier.size(62.dp).clip(CircleShape).background(Color.White), contentScale = ContentScale.Crop)
                            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 5.dp)) {
                                Text(store.name, fontSize = 9.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                if (store.verified) Icon(Icons.Default.Verified, null, tint = Orange, modifier = Modifier.padding(start = 2.dp).size(11.dp))
                            }
                            Text("@"+store.handle, fontSize = 8.sp, color = Color.Gray, maxLines = 1)
                        }
                    }
                }
            }

            val liveBrands = liveProducts.map { it.brand }.filter { it.isNotBlank() }.distinct()
            if (liveBrands.isNotEmpty()) {
                SectionHeading("Popüler Markalar", "Tüm Markalar", onMore = { onNavigate("Ara:") })
                Column(Modifier.padding(horizontal = 12.dp)) {
                    liveBrands.take(12).chunked(3).forEach { row ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            row.forEach { brand ->
                                Surface(Modifier.weight(1f).padding(bottom = 8.dp).clickable { onNavigate("Ara:" + brand) }, color = Color.White, shape = RoundedCornerShape(10.dp), border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFEEEEEE))) {
                                    Box(Modifier.height(58.dp), contentAlignment = Alignment.Center) { Text(brand, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Ink, maxLines = 1, overflow = TextOverflow.Ellipsis) }
                                }
                            }
                        }
                    }
                }
            }
            Column(Modifier.padding(horizontal = 12.dp).padding(top = 18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TrustItem(Icons.Default.LocalShipping, "Hızlı Teslimat", "Siparişin hızla kapında", Modifier.weight(1f))
                    TrustItem(Icons.Default.Security, "Güvenli Ödeme", "Güvenli alışveriş deneyimi", Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TrustItem(Icons.Default.Refresh, "Kolay İade", "Kolay ve hızlı iade", Modifier.weight(1f))
                    TrustItem(Icons.Default.HeadsetMic, "7/24 Destek", "Her zaman yanındayız", Modifier.weight(1f))
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun ProductRow(
    products: List<MarketplaceProduct>,
    favoriteIds: Set<String>,
    onFavorite: (MarketplaceProduct) -> Unit,
    onProduct: (MarketplaceProduct) -> Unit
) {
    LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        items(products, key = { it.id }) { product ->
            Column(Modifier.width(158.dp).clip(RoundedCornerShape(9.dp)).background(Color.White)) {
                Box(Modifier.fillMaxWidth().height(170.dp).background(Color(0xFFF4F4F4))) {
                    AsyncImage(model = product.imageUrl, contentDescription = product.name, modifier = Modifier.fillMaxSize().clickable { onProduct(product) }, contentScale = ContentScale.Crop)
                    Text("YENİ", Modifier.align(Alignment.TopStart).padding(7.dp).background(Color.White.copy(alpha = .95f), RoundedCornerShape(4.dp)).padding(horizontal = 6.dp, vertical = 4.dp), color = Color(0xFFE76D15), fontSize = 9.sp, fontWeight = FontWeight.Bold)
                    IconButton(onClick = { onFavorite(product) }, modifier = Modifier.align(Alignment.TopEnd).padding(4.dp).size(34.dp).background(Color.White.copy(alpha = .95f), CircleShape)) {
                        Icon(if (favoriteIds.contains(product.id)) Icons.Default.Favorite else Icons.Default.FavoriteBorder, null, tint = if (favoriteIds.contains(product.id)) Orange else Ink, modifier = Modifier.size(18.dp))
                    }
                }
                Column(Modifier.padding(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(product.sellerName.ifBlank { product.brand }, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Ink, maxLines = 1, modifier = Modifier.weight(1f))
                        if (product.verified) Icon(Icons.Default.Verified, null, tint = Orange, modifier = Modifier.size(13.dp))
                    }
                    Text(product.name, Modifier.padding(top = 3.dp).heightIn(min = 30.dp).clickable { onProduct(product) }, fontSize = 11.sp, color = Color(0xFF555555), maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Row(Modifier.padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                        if ((product.oldPriceKurus ?: 0) > product.priceKurus) Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format((product.oldPriceKurus ?: 0) / 100.0), color = Color.Gray, fontSize = 9.sp, textDecoration = androidx.compose.ui.text.style.TextDecoration.LineThrough)
                        Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(product.priceKurus / 100.0), Modifier.padding(start = 5.dp), color = Orange, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                    }
                    Text("Ürünü İncele", Modifier.padding(top = 7.dp).clickable { onProduct(product) }, fontSize = 10.sp, color = Orange, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
private fun SectionHeading(title: String, more: String, onMore: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp).padding(top = 22.dp, bottom = 11.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(title, Modifier.weight(1f), fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Ink)
        Text(more, color = Orange, fontSize = 10.sp, fontWeight = FontWeight.Bold, modifier = Modifier.clickable { onMore() })
    }
}

@Composable
private fun TrustItem(icon: androidx.compose.ui.graphics.vector.ImageVector, title: String, subtitle: String, modifier: Modifier = Modifier) {
    Surface(modifier = modifier, color = Color.White, shape = RoundedCornerShape(10.dp)) {
        Row(Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(34.dp).clip(CircleShape).background(Color(0xFFFFF1E6)), contentAlignment = Alignment.Center) {
                Icon(icon, null, tint = Orange, modifier = Modifier.size(18.dp))
            }
            Column(Modifier.padding(start = 8.dp)) {
                Text(title, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Ink)
                Text(subtitle, fontSize = 8.sp, color = Color.Gray, maxLines = 1)
            }
        }
    }
}
