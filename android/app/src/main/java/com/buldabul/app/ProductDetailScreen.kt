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
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

private fun productMoney(kurus: Int): String = NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(kurus / 100.0)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProductDetailScreen(product: MarketplaceProduct, onBack: () -> Unit, onCart: () -> Unit, onLogin: () -> Unit, onStore: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val images = product.imageUrls.ifEmpty { listOf(product.imageUrl).filter { it.isNotBlank() } }
    val pager = rememberPagerState(pageCount = { images.size.coerceAtLeast(1) })
    var color by remember { mutableStateOf<MarketplaceColor?>(null) }
    var size by remember { mutableStateOf<String?>(null) }
    var sheet by remember { mutableStateOf<String?>(null) }
    var zoom by remember { mutableFloatStateOf(1f) }
    var quantity by remember { mutableIntStateOf(1) }
    var added by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var isFavorite by remember { mutableStateOf(false) }
    var actionMessage by remember { mutableStateOf("") }
    LaunchedEffect(product.id) { try { isFavorite = withContext(Dispatchers.IO) { MarketplaceRepository.favorites(context).any { it.id == product.id } } } catch (_: Exception) { } }
    val zoomState = rememberTransformableState { scale, _, _ -> zoom = (zoom * scale).coerceIn(1f, 4f) }

    Scaffold(
        containerColor = Color(0xFFF5F5F5),
        topBar = {
            TopAppBar(
                title = { Text(product.name, maxLines = 1, fontSize = 15.sp, fontWeight = FontWeight.SemiBold) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Geri") } },
                actions = { IconButton(onClick = { scope.launch { try { withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, product.id) }; isFavorite = !isFavorite } catch (_: Exception) { actionMessage = "Favorilere eklemek için giriş yap."; onLogin() } } }) { Icon(if (isFavorite) androidx.compose.material.icons.Icons.Default.Favorite else Icons.Default.FavoriteBorder, contentDescription = "Favoriler", tint = if (isFavorite) Color(0xFFF27A1A) else Color(0xFF252525)) } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        },
        bottomBar = {
            Surface(color = Color.White, shadowElevation = 12.dp) {
                Row(Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(productMoney(product.priceKurus), fontWeight = FontWeight.Bold, color = Color(0xFFF27A1A), style = MaterialTheme.typography.titleLarge)
                        Text(if (product.stock > 0) "Stokta" else "Tükendi", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    }
                    Button(
                        enabled = !busy && product.stock > 0 && (!product.sizes.isNotEmpty() || size != null) && (!product.colors.isNotEmpty() || color != null),
                        onClick = {
                            busy = true
                            actionMessage = ""
                            scope.launch {
                                try {
                                    withContext(Dispatchers.IO) {
                                        MarketplaceRepository.addCartItem(context, product.id, color?.id, size, quantity)
                                    }
                                    val existing = NativeCartStore.items.indexOfFirst { it.productId == product.id && it.color == color?.id && it.size == size }
                                    if (existing >= 0) {
                                        val current = NativeCartStore.items[existing]
                                        NativeCartStore.items[existing] = current.copy(qty = (current.qty + quantity).coerceAtMost(current.stock))
                                    } else {
                                        NativeCartStore.items.add(CartLine(
                                            id = product.id + (color?.id ?: "") + (size ?: ""),
                                            productId = product.id,
                                            brand = product.brand,
                                            name = product.name,
                                            image = product.imageUrl,
                                            priceKurus = product.priceKurus,
                                            oldPriceKurus = product.oldPriceKurus ?: product.priceKurus,
                                            stock = product.stock,
                                            qty = quantity,
                                            sellerName = product.sellerName,
                                            sellerHandle = product.sellerHandle,
                                            color = color?.id,
                                            size = size
                                        ))
                                    }
                                    onCart()
                                } catch (e: Exception) {
                                    if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") {
                                        actionMessage = "Sepete eklemek için giriş yap."
                                        onLogin()
                                    } else actionMessage = "Ürün sepete eklenemedi. Tekrar dene."
                                } finally { busy = false }
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF27A1A)),
                        shape = RoundedCornerShape(12.dp)
                    ) { Icon(Icons.Default.ShoppingCart, null); Text(if (busy) " Ekleniyor…" else " Sepete Ekle") }
                }
            }
        }
    ) { pad ->
        Column(Modifier.fillMaxSize().padding(pad).verticalScroll(rememberScrollState())) {
            if (images.isNotEmpty()) {
                Box(Modifier.fillMaxWidth().height(440.dp).background(Color.White)) {
                    HorizontalPager(state = pager, modifier = Modifier.fillMaxSize()) { page ->
                        AsyncImage(
                            model = images[page],
                            contentDescription = product.name,
                            modifier = Modifier.fillMaxSize().graphicsLayer(scaleX = zoom, scaleY = zoom)
                                .transformable(zoomState)
                                .pointerInput(page) { detectTapGestures(onDoubleTap = { zoom = if (zoom > 1f) 1f else 2f }) }
                        )
                    }
                    if (images.size > 1) Text(
                        "${pager.currentPage + 1} / ${images.size}",
                        Modifier.align(Alignment.BottomEnd).padding(12.dp).clip(RoundedCornerShape(20.dp))
                            .background(Color.Black.copy(alpha = .55f)).padding(horizontal = 10.dp, vertical = 5.dp),
                        color = Color.White
                    )
                }
            }
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(Modifier.fillMaxWidth().clickable(enabled = product.sellerHandle.isNotBlank()) { onStore() }, verticalAlignment = Alignment.CenterVertically) {
                    if (!product.sellerAvatar.isNullOrBlank()) AsyncImage(model = product.sellerAvatar, contentDescription = null, modifier = Modifier.size(38.dp).clip(CircleShape))
                    Column(Modifier.weight(1f).padding(start = 9.dp)) {
                        Text(product.sellerName, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                        Text(product.brand, style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    }
                    if (product.verified) Text("✓ Doğrulanmış", color = Color(0xFFF27A1A), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                }
                Text(product.name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(productMoney(product.priceKurus), color = Color(0xFFF27A1A), fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleLarge)
                    if ((product.oldPriceKurus ?: 0) > product.priceKurus) Text(productMoney(product.oldPriceKurus!!), Modifier.padding(start = 9.dp), color = Color.Gray, style = MaterialTheme.typography.bodySmall)
                }
                Text(if (product.stock <= 0) "Tükendi" else if (product.stock <= 5) "Son ${product.stock} ürün" else "Stokta", color = if (product.stock <= 0) Color.Gray else Color(0xFF21864B), fontSize = 12.sp)
                if (product.colors.isNotEmpty()) {
                    HorizontalDivider()
                    Text("Renk: ${color?.name ?: "Seçiniz"}", fontWeight = FontWeight.SemiBold)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        product.colors.forEach { option ->
                            Box(Modifier.size(36.dp).clip(CircleShape).background(Color(android.graphics.Color.parseColor(option.hex))).clickable { color = option }.padding(2.dp)) {
                                if (color?.id == option.id) Surface(Modifier.fillMaxSize(), shape = CircleShape, color = Color.Transparent, border = androidx.compose.foundation.BorderStroke(2.dp, Color(0xFFF27A1A))) {}
                            }
                        }
                    }
                }
                if (product.sizes.isNotEmpty()) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("Beden", Modifier.weight(1f), fontWeight = FontWeight.SemiBold)
                        TextButton(onClick = { sheet = "Beden tablosu" }) { Text("Beden tablosu", color = Color(0xFFF27A1A)) }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        product.sizes.forEach { option ->
                            FilterChip(selected = size == option, onClick = { size = option }, label = { Text(option) })
                        }
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Adet", Modifier.weight(1f), fontWeight = FontWeight.SemiBold)
                    IconButton(onClick = { quantity = (quantity - 1).coerceAtLeast(1) }) { Text("−", fontSize = 20.sp) }
                    Text(quantity.toString(), fontWeight = FontWeight.Bold)
                    IconButton(onClick = { quantity = (quantity + 1).coerceAtMost(product.stock.coerceAtLeast(1)) }) { Text("+", fontSize = 20.sp) }
                }
                HorizontalDivider()
                Text("Ürün Açıklaması", fontWeight = FontWeight.Bold)
                Text(product.description.ifBlank { "Satıcı tarafından henüz açıklama eklenmemiş." }, color = Color(0xFF555555), lineHeight = 21.sp)
                if (actionMessage.isNotBlank()) Text(actionMessage, color = Color(0xFFB42318), fontSize = 12.sp)
                Text("Ürün kodu: ${product.id}", color = Color.Gray, fontSize = 10.sp)
            }
        }
    }
    if (sheet != null) ModalBottomSheet(onDismissRequest = { sheet = null }, containerColor = Color.White) {
        Column(Modifier.fillMaxWidth().padding(22.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(sheet!!, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(product.sizes.joinToString(" · ").ifBlank { "Bu ürün için beden bilgisi bulunmuyor." })
            TextButton(onClick = { sheet = null }) { Text("Kapat", color = Color(0xFFF27A1A)) }
        }
    }
}
