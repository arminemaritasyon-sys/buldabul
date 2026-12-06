package com.buldabul.app

import com.buldabul.app.ui.theme.buldabulColors
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OrdersScreen(onBack: () -> Unit, onLogin: () -> Unit = {}) {
    val context = LocalContext.current
    var orders by remember { mutableStateOf<List<CustomerOrder>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var failed by remember { mutableStateOf(false) }
    var signedOut by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        try { orders = withContext(Dispatchers.IO) { CustomerAccountRepository.orders(context) } }
        catch (e: Exception) { signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"; failed = !signedOut }
        finally { loading = false }
    }
    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = { TopAppBar(title = { Text("Siparişlerim", fontWeight = FontWeight.SemiBold) }, navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null) } }, colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)) }
    ) { pad ->
        when {
            loading -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = MaterialTheme.buldabulColors.brand) }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad).padding(24.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Siparişlerini görmek için giriş yap.", color = MaterialTheme.buldabulColors.inkTertiary)
                Button(onClick = onLogin, modifier = Modifier.padding(top = 12.dp), colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.buldabulColors.brand)) { Text("Giriş Yap") }
            }
            failed -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { Text("Siparişler yüklenemedi. Tekrar dene.", color = MaterialTheme.buldabulColors.inkTertiary) }
            orders.isEmpty() -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { Text("Henüz siparişin bulunmuyor.", color = MaterialTheme.buldabulColors.inkTertiary) }
            else -> LazyColumn(Modifier.fillMaxSize().padding(pad), contentPadding = PaddingValues(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(orders, key = { it.id }) { order ->
                    val statusLabel = when (order.status) { "pending" -> "Alındı"; "confirmed" -> "Onaylandı"; "processing" -> "Hazırlanıyor"; "shipped" -> "Kargoda"; "delivered" -> "Teslim Edildi"; "cancelled" -> "İptal"; "refunded" -> "İade"; else -> order.status }
                    val paymentLabel = when (order.paymentStatus) { "paid" -> "Ödendi"; "pending" -> "Bekliyor"; "failed" -> "Başarısız"; "refunded" -> "İade"; else -> order.paymentStatus }
                    Surface(color = Color.White, shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text("Sipariş #${order.orderNumber}", modifier = Modifier.weight(1f), fontWeight = FontWeight.Bold, color = MaterialTheme.buldabulColors.ink)
                                Text(statusLabel, color = MaterialTheme.buldabulColors.brand, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                            }
                            Text(order.createdAt.take(10), color = MaterialTheme.buldabulColors.inkTertiary, fontSize = 10.sp)
                            order.items.forEach { item ->
                                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                    Column(Modifier.weight(1f)) {
                                        Text(item.title, fontSize = 12.sp, color = Color(0xFF444444), fontWeight = FontWeight.Medium)
                                        if (item.variant.isNotBlank()) Text(item.variant, fontSize = 10.sp, color = MaterialTheme.buldabulColors.inkTertiary)
                                        Text("${item.quantity} adet", fontSize = 10.sp, color = MaterialTheme.buldabulColors.inkTertiary)
                                    }
                                    Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(item.lineTotal), fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                                }
                            }
                            HorizontalDivider(color = Color(0xFFF0F0F0))
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text("Ödeme: $paymentLabel", fontSize = 10.sp, color = MaterialTheme.buldabulColors.inkTertiary, modifier = Modifier.weight(1f))
                                Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(order.total), fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.buldabulColors.brand)
                            }
                        }
                    }
                }
            }
        }
    }
}
