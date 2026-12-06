package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items as lazyItems
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.layout.ContentScale
import com.buldabul.app.ui.components.AppButton
import com.buldabul.app.ui.components.EmptyState
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import com.buldabul.app.util.displayStoreName
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

data class CartLine(
    val id: String,
    val productId: String,
    val brand: String,
    val name: String,
    val image: String,
    val priceKurus: Int,
    val oldPriceKurus: Int,
    val stock: Int,
    val qty: Int,
    val sellerName: String,
    val sellerHandle: String,
    val color: String? = null,
    val size: String? = null
)

private data class CartTotals(val subtotal: Int, val productDiscount: Int, val couponDiscount: Int, val shipping: Int, val total: Int, val count: Int)
private fun cartMoney(kurus: Int): String = NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(kurus / 100.0)
private fun calculateCart(items: List<CartLine>, selected: List<Boolean>, coupon: String?): CartTotals {
    val eligible = items.indices.filter { selected.getOrElse(it) { true } && items[it].stock > 0 }
    val subtotal = eligible.sumOf { items[it].priceKurus * items[it].qty }
    val oldTotal = eligible.sumOf { items[it].oldPriceKurus * items[it].qty }
    val productDiscount = (oldTotal - subtotal).coerceAtLeast(0)
    var couponDiscount = when (coupon) {
        "BULDABUL10" -> minOf(subtotal * 10 / 100, 15000)
        "HOSGELDIN" -> if (subtotal >= 30000) 5000 else 0
        else -> 0
    }
    couponDiscount = minOf(couponDiscount, subtotal)
    val shipping = if (subtotal >= 50000) 0 else 4990
    return CartTotals(subtotal, productDiscount, couponDiscount, shipping, (subtotal - couponDiscount + shipping).coerceAtLeast(0), eligible.sumOf { items[it].qty })
}

object NativeCartStore {
    val items = androidx.compose.runtime.mutableStateListOf<CartLine>()
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CartScreen(onBack: () -> Unit, onLogin: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val items = NativeCartStore.items
    var loading by remember { mutableStateOf(true) }
    var signedOut by remember { mutableStateOf(false) }
    var busyId by remember { mutableStateOf<String?>(null) }
    var loadMessage by remember { mutableStateOf("") }
    LaunchedEffect(Unit) {
        try {
            val result = withContext(Dispatchers.IO) { MarketplaceRepository.cart(context) }
            items.clear()
            result.forEach { row ->
                val p = row.product
                items.add(CartLine(id = p.id + (row.colorId ?: "") + (row.size ?: ""), productId = p.id, brand = p.brand, name = p.name, image = p.imageUrl, priceKurus = p.priceKurus, oldPriceKurus = p.oldPriceKurus ?: p.priceKurus, stock = p.stock, qty = row.quantity, sellerName = p.sellerName, sellerHandle = p.sellerHandle, color = row.colorId, size = row.size))
            }
        } catch (e: Exception) {
            signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"
            if (!signedOut) loadMessage = "Sepet şu anda yüklenemiyor."
        } finally { loading = false }
    }
    var selected by remember { mutableStateOf(emptyList<Boolean>()) }
    var coupon by remember { mutableStateOf<String?>(null) }
    var couponOpen by remember { mutableStateOf(false) }
    var summaryOpen by remember { mutableStateOf(false) }
    LaunchedEffect(items.size) { selected = items.map { true } }
    val totals = calculateCart(items, selected, coupon)

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(title = { Text("Sepetim", fontWeight = FontWeight.SemiBold) }, navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null) } }, colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.surface))
        },
        bottomBar = {
            if (items.isNotEmpty()) Surface(color = Color.White, shadowElevation = 12.dp) {
                Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Toplam (${totals.count} ürün)", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.buldabulColors.inkTertiary)
                        Text(cartMoney(totals.total), fontWeight = FontWeight.Bold, color = MaterialTheme.buldabulColors.brand, style = MaterialTheme.typography.titleLarge)
                    }
                    AppButton("Sepeti Onayla", onClick = { summaryOpen = true }, modifier = Modifier.weight(1f))
                }
            }
        }
    ) { pad ->
        if (loading) {
            Column(Modifier.fillMaxSize().padding(pad).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) { repeat(3) { Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large) { Row(Modifier.fillMaxWidth().padding(14.dp), verticalAlignment = Alignment.CenterVertically) { Box(Modifier.size(88.dp, 104.dp).clip(MaterialTheme.buldabulShapes.medium).background(MaterialTheme.buldabulColors.surfaceMuted)); Column(Modifier.weight(1f).padding(start = 12.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) { Box(Modifier.fillMaxWidth(.6f).height(11.dp).clip(RoundedCornerShape(20.dp)).background(MaterialTheme.buldabulColors.surfaceMuted)); Box(Modifier.fillMaxWidth().height(14.dp).clip(RoundedCornerShape(20.dp)).background(MaterialTheme.buldabulColors.surfaceMuted)) } } } } }
        } else if (signedOut) {
            Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Sepetini görmek için giriş yap", "Giriş yaptıktan sonra sepetindeki ürünlere ulaşabilirsin.", "Giriş Yap", onLogin)
            }
        } else if (loadMessage.isNotBlank()) {
            Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { Text(loadMessage, color = MaterialTheme.buldabulColors.inkTertiary) }
        } else if (items.isEmpty()) {
            Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Sepetin henüz boş", "Buldabul'da keşfettiğin ürünleri burada görebilirsin.", "Alışverişe dön", onBack)
            }
        } else LazyColumn(Modifier.fillMaxSize().padding(pad), contentPadding = PaddingValues(14.dp), verticalArrangement = Arrangement.spacedBy(11.dp)) {
            item {
                Surface(shape = RoundedCornerShape(12.dp), color = Color.White, modifier = Modifier.fillMaxWidth().clickable { couponOpen = true }) {
                    Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("Kupon kodu", Modifier.weight(1f), fontWeight = FontWeight.SemiBold)
                        Text(coupon ?: "Kupon seç", color = MaterialTheme.buldabulColors.brand)
                    }
                }
            }
            lazyItems(items, key = { it.id + (it.color ?: "") + (it.size ?: "") }) { item ->
                val index = items.indexOf(item)
                Surface(shape = MaterialTheme.buldabulShapes.large, color = MaterialTheme.buldabulColors.surface) {
                    Row(Modifier.fillMaxWidth().padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(selected.getOrElse(index) { true }, { value -> selected = selected.toMutableList().also { while (it.size < items.size) it.add(true); it[index] = value } }, colors = CheckboxDefaults.colors(checkedColor = MaterialTheme.buldabulColors.brand))
                        AsyncImage(model = item.image, contentDescription = item.name, modifier = Modifier.size(88.dp).clip(MaterialTheme.buldabulShapes.medium), contentScale = ContentScale.Crop)
                        Column(Modifier.weight(1f).padding(start = 9.dp)) {
                            Text(displayStoreName(item.sellerName), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                            Text(item.name, maxLines = 2, style = MaterialTheme.typography.bodyMedium)
                            if (item.size != null || item.color != null) Text(listOfNotNull(item.color, item.size).joinToString(" · "), color = MaterialTheme.buldabulColors.inkTertiary, style = MaterialTheme.typography.labelSmall)
                            Text(cartMoney(item.priceKurus), color = MaterialTheme.buldabulColors.brand, fontWeight = FontWeight.Bold)
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                IconButton(onClick = { scope.launch { busyId=item.id; try { val next=(item.qty-1).coerceAtLeast(1); withContext(Dispatchers.IO) { MarketplaceRepository.updateCartQuantity(context,item.productId,item.color,item.size,next) }; val i=items.indexOf(item); if(i>=0) items[i]=item.copy(qty=next) } catch (_:Exception) { loadMessage="Sepet güncellenemedi." } finally { busyId=null } } }, modifier = Modifier.size(32.dp), enabled=busyId!=item.id) { Icon(Icons.Default.Remove, null) }
                                Text(item.qty.toString(), fontWeight = FontWeight.Bold)
                                IconButton(onClick = { scope.launch { busyId=item.id; try { val next=(item.qty+1).coerceAtMost(item.stock); withContext(Dispatchers.IO) { MarketplaceRepository.updateCartQuantity(context,item.productId,item.color,item.size,next) }; val i=items.indexOf(item); if(i>=0) items[i]=item.copy(qty=next) } catch (_:Exception) { loadMessage="Sepet güncellenemedi." } finally { busyId=null } } }, modifier = Modifier.size(32.dp), enabled = item.qty < item.stock && busyId!=item.id) { Icon(Icons.Default.Add, null) }
                                Spacer(Modifier.weight(1f))
                                IconButton(onClick = { scope.launch { busyId=item.id; try { withContext(Dispatchers.IO) { MarketplaceRepository.removeCartItem(context,item.productId,item.color,item.size) }; items.remove(item); selected=items.map { true } } catch (_:Exception) { loadMessage="Ürün sepetten kaldırılamadı." } finally { busyId=null } } }, enabled=busyId!=item.id) { Icon(Icons.Default.DeleteOutline, null, tint = MaterialTheme.buldabulColors.inkTertiary) }
                            }
                        }
                    }
                }
            }
            item {
                Surface(shape = RoundedCornerShape(14.dp), color = Color.White) {
                    Column(Modifier.fillMaxWidth().padding(15.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                        Text("Sipariş Özeti", fontWeight = FontWeight.Bold)
                        Text("Ürün ara toplamı: ${cartMoney(totals.subtotal)}")
                        Text("Ürün indirimi: -${cartMoney(totals.productDiscount)}")
                        Text("Kupon indirimi: -${cartMoney(totals.couponDiscount)}")
                        Text("Kargo: ${if (totals.shipping == 0) "Ücretsiz" else cartMoney(totals.shipping)}")
                        Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
                            Text(
                                if (totals.shipping == 0) "Ücretsiz kargo kazandın" else "Ücretsiz kargo için ${cartMoney((50000 - totals.subtotal).coerceAtLeast(0))} daha",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.buldabulColors.inkSecondary
                            )
                            LinearProgressIndicator(
                                progress = { (totals.subtotal / 50000f).coerceIn(0f, 1f) },
                                modifier = Modifier.fillMaxWidth().height(4.dp),
                                color = MaterialTheme.buldabulColors.brand,
                                trackColor = MaterialTheme.buldabulColors.surfaceMuted
                            )
                        }
                    }
                }
            }
        }
    }

    if (couponOpen) ModalBottomSheet(onDismissRequest = { couponOpen = false }, containerColor = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.sheet, scrimColor = Color.Black.copy(alpha = .4f), dragHandle = { Box(Modifier.padding(top = 12.dp, bottom = 8.dp).width(36.dp).height(4.dp).clip(RoundedCornerShape(50)).background(Color(0xFFD9D9E0))) }) {
        Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Kupon seç", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            listOf("BULDABUL10", "HOSGELDIN").forEach { code -> OutlinedButton(onClick = { coupon = code; couponOpen = false }, modifier = Modifier.fillMaxWidth()) { Text(code) } }
            TextButton(onClick = { coupon = null; couponOpen = false }) { Text("Kuponu kaldır") }
        }
    }
    if (summaryOpen) ModalBottomSheet(onDismissRequest = { summaryOpen = false }, containerColor = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.sheet, scrimColor = Color.Black.copy(alpha = .4f), dragHandle = { Box(Modifier.padding(top = 12.dp, bottom = 8.dp).width(36.dp).height(4.dp).clip(RoundedCornerShape(50)).background(Color(0xFFD9D9E0))) }) {
        Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Ödenecek tutar", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(cartMoney(totals.total), style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.buldabulColors.brand, fontWeight = FontWeight.Bold)
            Text("Ürün: ${cartMoney(totals.subtotal)}")
            Text("İndirim: -${cartMoney(totals.productDiscount + totals.couponDiscount)}")
            Text("Kargo: ${if (totals.shipping == 0) "Ücretsiz" else cartMoney(totals.shipping)}")
            Text("Ödeme ve sipariş oluşturma henüz ortak müşteri ödeme altyapısına bağlanmadı.", color = MaterialTheme.buldabulColors.inkTertiary, style = MaterialTheme.typography.bodySmall)
            Button(onClick = { summaryOpen = false }, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.buldabulColors.brand)) { Text("Kapat") }
        }
    }
}
