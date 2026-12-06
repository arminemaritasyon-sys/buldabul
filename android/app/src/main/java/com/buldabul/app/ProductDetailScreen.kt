package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.rememberTransformableState
import androidx.compose.foundation.gestures.transformable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import androidx.compose.ui.platform.LocalContext
import com.buldabul.app.ui.components.AppButton
import com.buldabul.app.ui.components.StoreAvatar
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import com.buldabul.app.util.displayStoreName
import com.buldabul.app.util.formatProductCode
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

private fun productMoney(kurus: Int): String =
    NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(kurus / 100.0)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProductDetailScreen(
    product: MarketplaceProduct,
    onBack: () -> Unit,
    onCart: () -> Unit,
    onLogin: () -> Unit,
    onStore: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val colors = MaterialTheme.buldabulColors
    val images = product.imageUrls.ifEmpty { listOf(product.imageUrl).filter { it.isNotBlank() } }
    val pager = rememberPagerState(pageCount = { images.size.coerceAtLeast(1) })
    var color by remember { mutableStateOf<MarketplaceColor?>(null) }
    var size by remember { mutableStateOf<String?>(null) }
    var sheet by remember { mutableStateOf<String?>(null) }
    var zoom by remember { mutableFloatStateOf(1f) }
    var added by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var isFavorite by remember { mutableStateOf(false) }
    var actionMessage by remember { mutableStateOf("") }
    var descriptionExpanded by remember { mutableStateOf(false) }

    LaunchedEffect(product.id) {
        try {
            isFavorite = withContext(Dispatchers.IO) {
                MarketplaceRepository.favorites(context).any { it.id == product.id }
            }
        } catch (_: Exception) { }
    }
    val zoomState = rememberTransformableState { scale, _, _ ->
        zoom = (zoom * scale).coerceIn(1f, 4f)
    }
    val storeName = displayStoreName(product.sellerName)
    val showBrand = product.brand.isNotBlank() && !product.brand.equals(storeName, true)
    val discount = product.oldPriceKurus?.takeIf { it > product.priceKurus }?.let {
        (((it - product.priceKurus) * 100) / it).coerceIn(1, 99)
    }

    Scaffold(
        containerColor = colors.surface,
        topBar = {},
        bottomBar = {
            Surface(color = colors.surface, shadowElevation = 10.dp) {
                Row(
                    Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Column(Modifier.weight(.8f)) {
                        Text(productMoney(product.priceKurus), color = colors.brandInk, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        if (discount != null) {
                            Text(productMoney(product.oldPriceKurus ?: 0), color = colors.inkTertiary, style = MaterialTheme.typography.bodySmall, textDecoration = TextDecoration.LineThrough)
                        }
                    }
                    AppButton(
                        text = when { busy -> "Ekleniyor…"; added -> "Eklendi ✓"; else -> "Sepete Ekle" },
                        modifier = Modifier.weight(1.5f),
                        enabled = !busy && product.stock > 0 &&
                            (product.sizes.isEmpty() || size != null) &&
                            (product.colors.isEmpty() || color != null),
                        onClick = {
                        busy = true
                        actionMessage = ""
                        scope.launch {
                            try {
                                withContext(Dispatchers.IO) {
                                    MarketplaceRepository.addCartItem(context, product.id, color?.id, size, 1)
                                }
                                val existing = NativeCartStore.items.indexOfFirst {
                                    it.productId == product.id && it.color == color?.id && it.size == size
                                }
                                if (existing >= 0) {
                                    val current = NativeCartStore.items[existing]
                                    NativeCartStore.items[existing] = current.copy(
                                        qty = (current.qty + 1).coerceAtMost(current.stock)
                                    )
                                } else {
                                    NativeCartStore.items.add(
                                        CartLine(
                                            id = product.id + (color?.id ?: "") + (size ?: ""),
                                            productId = product.id,
                                            brand = product.brand,
                                            name = product.name,
                                            image = product.imageUrl,
                                            priceKurus = product.priceKurus,
                                            oldPriceKurus = product.oldPriceKurus ?: product.priceKurus,
                                            stock = product.stock,
                                            qty = 1,
                                            sellerName = product.sellerName,
                                            sellerHandle = product.sellerHandle,
                                            color = color?.id,
                                            size = size
                                        )
                                    )
                                }
                                added = true
                                kotlinx.coroutines.delay(650)
                                onCart()
                            } catch (e: Exception) {
                                if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") {
                                    actionMessage = "Sepete eklemek için giriş yap."
                                    onLogin()
                                } else {
                                    actionMessage = "Ürün sepete eklenemedi. Tekrar dene."
                                }
                            } finally {
                                busy = false
                            }
                        }
                    }
                    )
                }
            }
        }
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())
        ) {
            Box(
                Modifier.fillMaxWidth().aspectRatio(4f / 5f).background(colors.surfaceMuted)
            ) {
                if (images.isNotEmpty()) {
                    HorizontalPager(state = pager, modifier = Modifier.fillMaxSize()) { page ->
                        AsyncImage(
                            model = images[page],
                            contentDescription = product.name,
                            modifier = Modifier.fillMaxSize().graphicsLayer(scaleX = zoom, scaleY = zoom)
                                .transformable(zoomState)
                                .pointerInput(page) {
                                    detectTapGestures(onDoubleTap = { zoom = if (zoom > 1f) 1f else 2f })
                                },
                            contentScale = ContentScale.Crop
                        )
                    }
                }
                Row(
                    Modifier.fillMaxWidth().statusBarsPadding().padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    GalleryAction(Icons.Default.ArrowBack, "Geri", onBack)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        GalleryAction(Icons.Default.Share, "Paylaş", onClick = { sheet = "Paylaş" })
                        GalleryAction(
                            if (isFavorite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                            "Favoriler",
                            onClick = {
                                scope.launch {
                                    try {
                                        withContext(Dispatchers.IO) {
                                            MarketplaceRepository.toggleFavorite(context, product.id)
                                        }
                                        isFavorite = !isFavorite
                                    } catch (_: Exception) {
                                        actionMessage = "Favorilere eklemek için giriş yap."
                                        onLogin()
                                    }
                                }
                            },
                            tint = if (isFavorite) colors.brand else Color.White
                        )
                        GalleryAction(Icons.Default.ShoppingCart, "Sepet", onCart)
                    }
                }
                if (images.size > 1) {
                    Row(
                        Modifier.align(Alignment.BottomCenter).padding(bottom = 14.dp),
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        repeat(images.size.coerceAtMost(8)) { index ->
                            Box(
                                Modifier.size(if (pager.currentPage == index) 16.dp else 5.dp, 5.dp)
                                    .clip(CircleShape)
                                    .background(if (pager.currentPage == index) colors.brand else Color.White.copy(alpha = .75f))
                            )
                        }
                        Text(
                            "${pager.currentPage + 1}/${images.size}",
                            Modifier.padding(start = 5.dp).clip(CircleShape)
                                .background(Color.Black.copy(alpha = .55f))
                                .padding(horizontal = 9.dp, vertical = 5.dp),
                            color = Color.White,
                            style = MaterialTheme.typography.labelSmall
                        )
                    }
                }
            }

            Column(
                Modifier.fillMaxWidth().offset(y = (-22).dp)
                    .clip(RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp))
                    .background(colors.surface)
                    .padding(horizontal = 18.dp, vertical = 20.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Row(
                    Modifier.fillMaxWidth().clickable(enabled = product.sellerHandle.isNotBlank(), onClick = onStore),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StoreAvatar(storeName, product.sellerAvatar, size = 42.dp)
                    Column(Modifier.weight(1f).padding(start = 10.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(storeName, color = colors.ink, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            if (product.verified) Text("  ✓", color = colors.brand, style = MaterialTheme.typography.labelLarge)
                        }
                        if (showBrand) Text(product.brand, color = colors.inkTertiary, style = MaterialTheme.typography.bodySmall, maxLines = 1)
                    }
                    Text("Mağazaya git  ›", color = colors.inkSecondary, style = MaterialTheme.typography.labelLarge)
                }

                Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
                    Text(product.name, color = colors.ink, style = MaterialTheme.typography.headlineMedium)
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(productMoney(product.priceKurus), color = colors.brand, style = MaterialTheme.typography.displaySmall.copy(fontFeatureSettings = "tnum"), fontWeight = FontWeight.Bold)
                        if (discount != null) {
                            Text(productMoney(product.oldPriceKurus ?: 0), color = colors.inkTertiary, style = MaterialTheme.typography.bodyMedium, textDecoration = TextDecoration.LineThrough)
                            Text("%$discount", Modifier.clip(CircleShape).background(colors.successSoft).padding(horizontal = 8.dp, vertical = 5.dp), color = colors.success, style = MaterialTheme.typography.labelSmall)
                        }
                    }
                    if (product.stock in 1..5) {
                        Text("Son ${product.stock} ürün", Modifier.clip(CircleShape).background(colors.brandSoft).padding(horizontal = 10.dp, vertical = 6.dp), color = colors.brandInk, style = MaterialTheme.typography.labelSmall)
                    }
                }

                if (product.colors.isNotEmpty()) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Renk seç", style = MaterialTheme.typography.titleMedium, color = colors.ink)
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            product.colors.forEach { option ->
                                val swatch = runCatching { Color(android.graphics.Color.parseColor(option.hex)) }.getOrDefault(colors.surfaceMuted)
                                Box(
                                    Modifier.size(40.dp).clip(CircleShape).background(swatch)
                                        .clickable { color = option },
                                    contentAlignment = Alignment.Center
                                ) {
                                    if (color?.id == option.id) {
                                        Box(Modifier.fillMaxSize().padding(2.dp).clip(CircleShape).background(Color.Transparent))
                                        Surface(Modifier.size(14.dp), shape = CircleShape, color = Color.White.copy(alpha = .9f)) {}
                                    }
                                }
                            }
                        }
                    }
                }

                if (product.sizes.isNotEmpty()) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Beden seç", Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, color = colors.ink)
                            TextButton(onClick = { sheet = "Beden tablosu" }) { Text("Beden tablosu", color = colors.brandInk) }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            product.sizes.forEach { option ->
                                val selected = size == option
                                Surface(
                                    modifier = Modifier.height(42.dp).clickable { size = option },
                                    shape = MaterialTheme.buldabulShapes.medium,
                                    color = if (selected) colors.brandSoft else colors.surfaceMuted,
                                    contentColor = if (selected) colors.brandInk else colors.ink
                                ) {
                                    Box(Modifier.padding(horizontal = 15.dp), contentAlignment = Alignment.Center) {
                                        Text(option, style = MaterialTheme.typography.labelLarge)
                                    }
                                }
                            }
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Ürün açıklaması", style = MaterialTheme.typography.titleMedium, color = colors.ink)
                    Text(
                        product.description.ifBlank { "Satıcı tarafından henüz açıklama eklenmemiş." },
                        color = colors.inkSecondary,
                        style = MaterialTheme.typography.bodyMedium,
                        maxLines = if (descriptionExpanded) Int.MAX_VALUE else 4,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (product.description.length > 160) {
                        Text(
                            if (descriptionExpanded) "Daha az göster" else "Devamını oku",
                            Modifier.clickable { descriptionExpanded = !descriptionExpanded },
                            color = colors.brandInk,
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }

                if (product.stock > 0) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("Güvenli ödeme ve takipli teslimat", color = colors.inkSecondary, style = MaterialTheme.typography.bodySmall)
                    }
                }
                formatProductCode(product.id)?.let {
                    Text("Ürün kodu  $it", color = colors.inkTertiary, style = MaterialTheme.typography.bodySmall)
                }
                if (actionMessage.isNotBlank()) Text(actionMessage, color = colors.danger, style = MaterialTheme.typography.bodySmall)
            }
        }
    }

    if (sheet != null) {
        ModalBottomSheet(
            onDismissRequest = { sheet = null },
            containerColor = colors.surface,
            shape = MaterialTheme.buldabulShapes.sheet,
            scrimColor = Color.Black.copy(alpha = .4f),
            dragHandle = {
                Box(Modifier.padding(top = 12.dp, bottom = 8.dp).width(36.dp).height(4.dp).clip(CircleShape).background(Color(0xFFD9D9E0)))
            }
        ) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 22.dp, vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(sheet ?: "", style = MaterialTheme.typography.headlineSmall)
                Text(product.sizes.joinToString(" · ").ifBlank { "Bu ürün için beden bilgisi bulunmuyor." }, color = colors.inkSecondary)
                AppButton("Kapat", onClick = { sheet = null }, modifier = Modifier.fillMaxWidth())
            }
        }
    }
}

@Composable
private fun GalleryAction(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    onClick: () -> Unit,
    tint: Color = Color.White
) {
    Box(
        Modifier.size(40.dp).clip(CircleShape).background(Color(0x66101014))
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Icon(icon, contentDescription = label, tint = tint, modifier = Modifier.size(20.dp))
    }
}
