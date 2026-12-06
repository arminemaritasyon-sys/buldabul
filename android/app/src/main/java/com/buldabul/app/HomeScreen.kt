package com.buldabul.app

import android.app.Activity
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
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import com.buldabul.app.ui.components.BuldabulBottomBar
import com.buldabul.app.ui.components.ProductCard
import com.buldabul.app.ui.components.ProductSkeletonRow
import com.buldabul.app.ui.components.SectionHeader
import com.buldabul.app.ui.components.SearchPill
import com.buldabul.app.ui.components.StoreAvatar
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.util.displayHandle
import com.buldabul.app.util.displayStoreName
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
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

private val Orange = Color(0xFFF27A1A)
private val Ink = Color(0xFF252525)
private val categories = listOf("Kadın","Erkek","Anne & Çocuk","Ev & Yaşam","Süpermarket","Kozmetik","Ayakkabı & Çanta","Elektronik","Spor & Outdoor","Saat & Aksesuar")


@Composable
fun HomeScreen() {
    var selected by remember { mutableStateOf("Ana Sayfa") }
    var selectedProduct by remember { mutableStateOf<MarketplaceProduct?>(null) }
    var selectedStoreHandle by remember { mutableStateOf("") }
    BackHandler(enabled = selected != "Ana Sayfa") {
        selected = when (selected) { "Mağaza" -> "Ürün"; "Ürün" -> "Ana Sayfa"; else -> "Ana Sayfa" }
    }
    val view = LocalView.current
    SideEffect {
        val window = (view.context as? Activity)?.window
        if (window != null) {
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = selected != "Keşfet"
        }
    }
    val cartCount by rememberCartBadgeCount(selected)
    val showBottomBar = selected !in setOf("Ürün", "Sepet", "Ödeme")
    Column(Modifier.fillMaxSize().background(MaterialTheme.buldabulColors.bg)) {
        Box(
            Modifier.weight(1f).fillMaxWidth().then(
                if (selected == "Keşfet" || selected == "Ürün") Modifier else Modifier.statusBarsPadding()
            )
        ) {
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
        if (showBottomBar) {
            val barColor = if (selected == "Keşfet") MaterialTheme.buldabulColors.discoverBar else MaterialTheme.buldabulColors.surface
            Box(Modifier.fillMaxWidth().background(barColor).navigationBarsPadding()) {
                BuldabulBottomBar(
                    selected = selected,
                    cartCount = cartCount,
                    isDiscover = selected == "Keşfet",
                    onSelect = { selected = it }
                )
            }
        }
    }
}


@Composable
private fun rememberCartBadgeCount(refreshKey: String): androidx.compose.runtime.State<Int> {
    val context = LocalContext.current
    val count = remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) {
        try {
            count.intValue = withContext(Dispatchers.IO) {
                MarketplaceRepository.cart(context).sumOf { it.quantity }
            }
        } catch (_: Exception) {
            count.intValue = 0
        }
    }
    return count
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
    var liveStores by remember { mutableStateOf<List<MarketplaceStore>>(emptyList()) }
    var productsLoading by remember { mutableStateOf(true) }
    var favoriteIds by remember { mutableStateOf(setOf<String>()) }
    var placeholderIndex by remember { mutableIntStateOf(0) }
    val placeholders = listOf("Ürün, marka veya mağaza ara", "Yeni favorini keşfet", "Bir şeyler ara…")
    val colors = MaterialTheme.buldabulColors

    LaunchedEffect(Unit) {
        while (true) {
            delay(3200)
            placeholderIndex = (placeholderIndex + 1) % placeholders.size
        }
    }
    LaunchedEffect(Unit) {
        try { liveProducts = withContext(Dispatchers.IO) { MarketplaceRepository.products() } }
        catch (_: Exception) { liveProducts = emptyList() }
        try { liveVideos = withContext(Dispatchers.IO) { MarketplaceRepository.videos() } }
        catch (_: Exception) { liveVideos = emptyList() }
        try { liveStores = withContext(Dispatchers.IO) { MarketplaceRepository.stores() } }
        catch (_: Exception) { liveStores = emptyList() }
        try {
            favoriteIds = withContext(Dispatchers.IO) { MarketplaceRepository.favorites(context) }.map { it.id }.toSet()
        } catch (_: Exception) { }
        try { cartCount = withContext(Dispatchers.IO) { MarketplaceRepository.cart(context).sumOf { it.quantity } } }
        catch (_: Exception) { cartCount = 0 }
        productsLoading = false
    }

    val deals = remember(liveProducts) { liveProducts.filter { (it.oldPriceKurus ?: 0) > it.priceKurus } }
    val categoryNames = remember(liveProducts) {
        liveProducts.flatMap { it.categoryNames }.filter { it.isNotBlank() }.distinct().take(10)
    }
    val heroProduct = liveProducts.firstOrNull()

    Column(Modifier.fillMaxSize().background(colors.bg)) {
        Column(
            Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState())
        ) {
            // Header
            Row(
                Modifier.fillMaxWidth().background(colors.surface).padding(start = 20.dp, end = 14.dp, top = 12.dp, bottom = 12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("Buldabul", color = colors.ink, fontSize = 27.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-1.1).sp)
                    Text("Tarzını bul. Kendini keşfet.", color = colors.inkTertiary, style = MaterialTheme.typography.labelSmall)
                }
                Spacer(Modifier.weight(1f))
                Box(
                    Modifier.size(44.dp).clip(CircleShape).background(colors.surfaceMuted).clickable { onNavigate("Favoriler") },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Outlined.FavoriteBorder, contentDescription = "Favoriler", tint = colors.ink, modifier = Modifier.size(21.dp))
                }
                Spacer(Modifier.width(9.dp))
                BadgedBox(badge = { if (cartCount > 0) Badge(containerColor = colors.brand) { Text(cartCount.toString()) } }) {
                    Box(
                        Modifier.size(44.dp).clip(CircleShape).background(colors.surfaceMuted).clickable { onNavigate("Sepet") },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Outlined.ShoppingBag, contentDescription = "Sepet", tint = colors.ink, modifier = Modifier.size(21.dp))
                    }
                }
            }

            // Search
            SearchPill(
                value = query,
                onValueChange = { query = it },
                placeholder = placeholders[placeholderIndex],
                modifier = Modifier.padding(horizontal = 18.dp, vertical = 12.dp),
                onSearch = { if (query.isNotBlank()) onNavigate("Ara:" + query.trim()) }
            )

            // Category rail
            if (categoryNames.isNotEmpty()) {
                LazyRow(
                    contentPadding = PaddingValues(horizontal = 18.dp),
                    horizontalArrangement = Arrangement.spacedBy(18.dp)
                ) {
                    items(categoryNames, key = { it }, contentType = { "category" }) { label ->
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier.width(66.dp).clickable {
                                onNavigate(if (categories.contains(label)) label else "Ara:$label")
                            }
                        ) {
                            Surface(
                                modifier = Modifier.size(58.dp),
                                shape = CircleShape,
                                color = colors.surface,
                                shadowElevation = 3.dp
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(Icons.Outlined.Category, contentDescription = label, tint = colors.brand, modifier = Modifier.size(25.dp))
                                }
                            }
                            Spacer(Modifier.height(8.dp))
                            Text(label, color = colors.inkSecondary, style = MaterialTheme.typography.labelSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
                Spacer(Modifier.height(20.dp))
            }

            // Editorial hero using a real product image when available
            Box(
                Modifier.fillMaxWidth().padding(horizontal = 18.dp).height(218.dp)
                    .clip(RoundedCornerShape(26.dp))
                    .background(Brush.linearGradient(listOf(Color(0xFF24201E), Color(0xFF6A3925), Color(0xFFF27A1A))))
                    .clickable { heroProduct?.let(onProduct) ?: onNavigate("Ara:") }
            ) {
                if (heroProduct != null && heroProduct.imageUrl.isNotBlank()) {
                    AsyncImage(
                        model = heroProduct.imageUrl,
                        contentDescription = heroProduct.name,
                        modifier = Modifier.fillMaxSize(),
                        contentScale = ContentScale.Crop,
                        alpha = 0.58f
                    )
                }
                Box(Modifier.fillMaxSize().background(Brush.horizontalGradient(listOf(Color(0xE61D1A18), Color(0x8C302017), Color.Transparent))))
                Column(
                    Modifier.align(Alignment.CenterStart).fillMaxWidth(0.72f).padding(start = 22.dp, top = 20.dp, bottom = 20.dp),
                    verticalArrangement = Arrangement.spacedBy(9.dp)
                ) {
                    Surface(color = Color.White.copy(alpha = 0.16f), shape = CircleShape) {
                        Text("BULDABUL SEÇKİSİ", Modifier.padding(horizontal = 11.dp, vertical = 6.dp), color = Color.White, style = MaterialTheme.typography.labelSmall, letterSpacing = 1.1.sp)
                    }
                    Text("Yeni sezon.
Yeni favorin.", color = Color.White, fontSize = 29.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold, letterSpacing = (-0.8).sp)
                    Text("Sana ilham veren parçaları keşfet.", color = Color.White.copy(alpha = .86f), style = MaterialTheme.typography.bodySmall, maxLines = 2)
                    Row(
                        Modifier.clip(CircleShape).background(Color.White).clickable { heroProduct?.let(onProduct) ?: onNavigate("Ara:") }.padding(horizontal = 15.dp, vertical = 9.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Keşfet", color = Color(0xFF282321), style = MaterialTheme.typography.labelLarge)
                        Spacer(Modifier.width(7.dp))
                        Icon(Icons.Default.ArrowForward, null, tint = Color(0xFF282321), modifier = Modifier.size(15.dp))
                    }
                }
                Surface(
                    Modifier.align(Alignment.TopEnd).padding(14.dp),
                    color = Color.Black.copy(alpha = .22f),
                    shape = CircleShape
                ) {
                    Icon(Icons.Outlined.AutoAwesome, null, tint = Color.White, modifier = Modifier.padding(9.dp).size(17.dp))
                }
            }

            // Video discovery
            if (liveVideos.isNotEmpty()) {
                HomeSectionTitle("İlham Verenler", "Tüm videolar", { onNavigate("Keşfet") })
                LazyRow(contentPadding = PaddingValues(horizontal = 18.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(liveVideos.take(8), key = { it.id }, contentType = { "video-preview" }) { video ->
                        Box(
                            Modifier.width(128.dp).height(176.dp).clip(RoundedCornerShape(19.dp))
                                .background(Color(0xFF242424)).clickable { onNavigate("Keşfet") }
                        ) {
                            if (video.posterUrl.isNotBlank()) {
                                AsyncImage(video.posterUrl, contentDescription = video.caption, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                            }
                            Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xB8000000)))))
                            Surface(Modifier.align(Alignment.Center), color = Color.White.copy(alpha = .9f), shape = CircleShape) {
                                Icon(Icons.Default.PlayArrow, null, tint = colors.ink, modifier = Modifier.padding(8.dp).size(19.dp))
                            }
                            Text("@${video.handle}", Modifier.align(Alignment.BottomStart).padding(10.dp), color = Color.White, style = MaterialTheme.typography.labelSmall, maxLines = 1)
                        }
                    }
                }
            }

            // Deals and products
            if (deals.isNotEmpty()) {
                HomeSectionTitle("Fırsatları kaçırma", "Tüm fırsatlar", { onNavigate("Ara:İndirimdekiler") })
                ProductRow(deals, favoriteIds, onFavorite = { product ->
                    scope.launch {
                        try {
                            withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, product.id) }
                            favoriteIds = if (product.id in favoriteIds) favoriteIds - product.id else favoriteIds + product.id
                        } catch (_: Exception) { onNavigate("Hesabım") }
                    }
                }, onProduct = onProduct)
            }

            if (productsLoading) {
                Box(Modifier.fillMaxWidth().height(210.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = colors.brand, strokeWidth = 2.dp)
                }
            } else if (liveProducts.isEmpty()) {
                Surface(
                    Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 22.dp),
                    color = colors.surface,
                    shape = RoundedCornerShape(22.dp)
                ) {
                    Column(Modifier.padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Outlined.Inventory2, null, tint = colors.inkTertiary, modifier = Modifier.size(30.dp))
                        Spacer(Modifier.height(10.dp))
                        Text("Şu anda yayında ürün yok", color = colors.ink, style = MaterialTheme.typography.titleMedium)
                        Text("Yeni ürünler eklendiğinde burada göreceksin.", color = colors.inkTertiary, style = MaterialTheme.typography.bodySmall)
                    }
                }
            } else {
                HomeSectionTitle("Senin için seçtiklerimiz", "Tüm ürünler", { onNavigate("Ara:") })
                ProductRow(liveProducts, favoriteIds, onFavorite = { product ->
                    scope.launch {
                        try {
                            withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, product.id) }
                            favoriteIds = if (product.id in favoriteIds) favoriteIds - product.id else favoriteIds + product.id
                        } catch (_: Exception) { onNavigate("Hesabım") }
                    }
                }, onProduct = onProduct)
            }

            if (liveStores.isNotEmpty()) {
                HomeSectionTitle("Keşfetmeye değer mağazalar", "Hepsini gör", { onNavigate("Keşfet") })
                LazyRow(contentPadding = PaddingValues(horizontal = 18.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    items(liveStores, key = { it.id }, contentType = { "store" }) { store ->
                        Column(
                            Modifier.width(82.dp).clickable { onNavigate("Mağaza:" + store.handle) },
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            StoreAvatar(store.name, store.avatar, size = 70.dp)
                            Row(Modifier.padding(top = 7.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(displayStoreName(store.name), color = colors.ink, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                if (store.verified) Icon(Icons.Default.Verified, null, tint = colors.brand, modifier = Modifier.padding(start = 3.dp).size(12.dp))
                            }
                            displayHandle(store.handle)?.let { Text(it, color = colors.inkTertiary, style = MaterialTheme.typography.labelSmall, maxLines = 1) }
                        }
                    }
                }
            }

            val brands = remember(liveProducts) { liveProducts.map { it.brand }.filter { it.isNotBlank() }.distinct().take(8) }
            if (brands.isNotEmpty()) {
                HomeSectionTitle("Öne çıkan markalar", "Tüm markalar", { onNavigate("Ara:") })
                LazyRow(contentPadding = PaddingValues(horizontal = 18.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(brands, key = { it }) { brand ->
                        Surface(
                            modifier = Modifier.height(48.dp).clickable { onNavigate("Ara:$brand") },
                            shape = RoundedCornerShape(14.dp),
                            color = colors.surface,
                            border = androidx.compose.foundation.BorderStroke(1.dp, colors.line)
                        ) {
                            Box(Modifier.padding(horizontal = 18.dp), contentAlignment = Alignment.Center) {
                                Text(brand, color = colors.ink, style = MaterialTheme.typography.labelLarge, maxLines = 1)
                            }
                        }
                    }
                }
            }

            Surface(
                Modifier.fillMaxWidth().padding(horizontal = 18.dp).padding(top = 28.dp, bottom = 24.dp),
                color = colors.surface,
                shape = RoundedCornerShape(22.dp)
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Text("Buldabul güvencesiyle", color = colors.ink, style = MaterialTheme.typography.titleMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        TrustItem(Icons.Default.LocalShipping, "Hızlı teslimat", "Siparişin kapında", Modifier.weight(1f))
                        TrustItem(Icons.Default.Security, "Güvenli ödeme", "Korunan alışveriş", Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        TrustItem(Icons.Default.Refresh, "Kolay iade", "Pratik iade süreci", Modifier.weight(1f))
                        TrustItem(Icons.Default.HeadsetMic, "Destek", "Yanındayız", Modifier.weight(1f))
                    }
                }
            }
        }
    }
}

@Composable
private fun HomeSectionTitle(title: String, action: String, onAction: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().padding(start = 18.dp, end = 18.dp, top = 28.dp, bottom = 13.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(title, Modifier.weight(1f), color = MaterialTheme.buldabulColors.ink, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, letterSpacing = (-0.35).sp)
        Text(action, Modifier.clip(CircleShape).clickable(onClick = onAction).padding(horizontal = 8.dp, vertical = 7.dp), color = MaterialTheme.buldabulColors.brand, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun ProductRow(
    products: List<MarketplaceProduct>,
    favoriteIds: Set<String>,
    onFavorite: (MarketplaceProduct) -> Unit,
    onProduct: (MarketplaceProduct) -> Unit
) {
    LazyRow(
        contentPadding = PaddingValues(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        items(products, key = { it.id }, contentType = { "product-card" }) { product ->
            ProductCard(
                product = product,
                isFavorite = favoriteIds.contains(product.id),
                onClick = { onProduct(product) },
                onFavorite = { onFavorite(product) },
                onAdd = { onProduct(product) },
                modifier = Modifier.width(160.dp)
            )
        }
    }
}

@Composable
private fun SectionHeading(title: String, more: String, onMore: () -> Unit) {
    SectionHeader(
        title = title,
        onAll = onMore,
        modifier = Modifier.padding(horizontal = 16.dp).padding(top = 28.dp, bottom = 10.dp)
    )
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
