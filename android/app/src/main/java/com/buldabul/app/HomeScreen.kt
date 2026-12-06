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
    var liveStores by remember { mutableStateOf<List<MarketplaceStore>>(emptyList())}
    var productsLoading by remember { mutableStateOf(true) }
    var favoriteIds by remember { mutableStateOf(setOf<String>()) }
    var announcementVisible by remember { mutableStateOf(true) }
    var placeholderIndex by remember { mutableIntStateOf(0) }
    val searchPlaceholders = listOf("Elbise ara", "@fenomen ara", "Kulaklık ara")
    LaunchedEffect(Unit) { while (true) { delay(3000); placeholderIndex = (placeholderIndex + 1) % searchPlaceholders.size } }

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
    val categoryStripNames = remember(liveProducts) { liveProducts.flatMap { it.categoryNames }.filter { it.isNotBlank() }.distinct().take(12) }

    Column(Modifier.fillMaxSize().background(MaterialTheme.buldabulColors.surface)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            if (announcementVisible) {
                Row(
                    Modifier.fillMaxWidth().height(32.dp).background(MaterialTheme.buldabulColors.brand)
                        .padding(start = 16.dp, end = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "Bugün 14:00'a kadar verilen siparişler aynı gün kargoda",
                        Modifier.weight(1f),
                        color = Color.White,
                        style = MaterialTheme.typography.labelSmall,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    IconButton(onClick = { announcementVisible = false }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Close, contentDescription = "Duyuruyu kapat", tint = Color.White, modifier = Modifier.size(15.dp))
                    }
                }
            }
            Row(
                Modifier.fillMaxWidth().background(MaterialTheme.buldabulColors.surface)
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Buldabul", color = MaterialTheme.buldabulColors.ink, fontSize = 28.sp, fontWeight = FontWeight.Bold, letterSpacing = (-0.6).sp)
                Spacer(Modifier.weight(1f))
                BadgedBox(badge = { if (cartCount > 0) Badge { Text(cartCount.toString()) } }) {
                    IconButton(onClick = { onNavigate("Sepet") }) {
                        Icon(Icons.Default.ShoppingCart, contentDescription = "Sepet", tint = MaterialTheme.buldabulColors.ink)
                    }
                }
            }
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth().background(MaterialTheme.buldabulColors.surface)
                    .padding(horizontal = 16.dp, vertical = 6.dp).height(52.dp),
                placeholder = { Text(searchPlaceholders[placeholderIndex], style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.buldabulColors.inkTertiary) },
                leadingIcon = { Icon(Icons.Default.Search, null, tint = MaterialTheme.buldabulColors.inkSecondary) },
                trailingIcon = {
                    IconButton(onClick = { if (query.isNotBlank()) onNavigate("Ara:" + query.trim()) }) {
                        Icon(Icons.Default.ArrowForward, null, tint = MaterialTheme.buldabulColors.brand)
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(50),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                keyboardActions = KeyboardActions(onSearch = { if (query.isNotBlank()) onNavigate("Ara:" + query.trim()) }),
                colors = OutlinedTextFieldDefaults.colors(
                    unfocusedBorderColor = Color.Transparent,
                    focusedBorderColor = MaterialTheme.buldabulColors.brand,
                    unfocusedContainerColor = MaterialTheme.buldabulColors.surfaceMuted,
                    focusedContainerColor = MaterialTheme.buldabulColors.surfaceMuted
                )
            )

            SectionHeading("Kategorileri Keşfet", "Tümünü Gör", onMore = { onNavigate("Ara:") })
            if (categoryStripNames.isNotEmpty()) {
                LazyRow(contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(categoryStripNames, key = { it }, contentType = { "category" }) { label ->
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier.width(68.dp).clickable {
                                onNavigate(if (categories.contains(label)) label else "Ara:" + label)
                            }
                        ) {
                            Box(
                                Modifier.size(64.dp).clip(CircleShape).background(MaterialTheme.buldabulColors.brandSoft),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Category, contentDescription = label, tint = MaterialTheme.buldabulColors.brandInk, modifier = Modifier.size(27.dp))
                            }
                            Spacer(Modifier.height(7.dp))
                            Text(label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.buldabulColors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }

            if (liveVideos.isNotEmpty()) {
                SectionHeading("Keşfet", "Videoları Gör", onMore = { onNavigate("Keşfet") })
                LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(liveVideos.take(8), key = { it.id }, contentType = { "video-preview" }) { video ->
                        Box(Modifier.width(136.dp).aspectRatio(9f / 16f).clip(RoundedCornerShape(20.dp)).background(Color.Black).clickable { onNavigate("Keşfet") }) {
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

            }

            if (liveStores.isNotEmpty()) {
                SectionHeading("Takip Etmen Gereken İçerik Üreticileri", "Hepsini Gör", onMore = { onNavigate("Keşfet") })
                LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(liveStores, key = { it.id }) { store ->
                        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.width(78.dp).clickable { onNavigate("Mağaza:" + store.handle) }) {
                            StoreAvatar(store.name, store.avatar, size = 72.dp)
                            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 5.dp)) {
                                Text(displayStoreName(store.name), fontSize = 9.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                if (store.verified) Icon(Icons.Default.Verified, null, tint = Orange, modifier = Modifier.padding(start = 2.dp).size(11.dp))
                            }
                            displayHandle(store.handle)?.let { Text(it, fontSize = 8.sp, color = Color.Gray, maxLines = 1) }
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
