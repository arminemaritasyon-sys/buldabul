package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import com.buldabul.app.ui.components.EmptyState
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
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
        catch (e: Exception) {
            signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"
            failed = !signedOut
        } finally { loading = false }
    }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(
                title = { Text("Siparişlerim", style = MaterialTheme.typography.headlineSmall) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.bg)
            )
        }
    ) { pad ->
        when {
            loading -> Column(Modifier.fillMaxSize().padding(pad).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                repeat(4) { Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large) { Box(Modifier.fillMaxWidth().height(128.dp).padding(16.dp).background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.medium)) } }
            }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Siparişlerini görmek için giriş yap", "Sipariş geçmişin hesabında güvenle saklanır.", "Giriş Yap", onLogin)
            }
            failed -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Siparişler yüklenemedi", "Bağlantını kontrol edip tekrar deneyebilirsin.", "Tekrar dene", onClick = { loading = true; failed = false })
            }
            orders.isEmpty() -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Henüz siparişin yok", "İlk siparişinden sonra durumunu burada takip edebilirsin.", "Alışverişe dön", onBack)
            }
            else -> LazyColumn(
                Modifier.fillMaxSize().padding(pad),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                items(orders, key = { it.id }, contentType = { "order-card" }) { order ->
                    val statusLabel = when (order.status) {
                        "pending" -> "Alındı"; "confirmed" -> "Onaylandı"; "processing" -> "Hazırlanıyor"
                        "shipped" -> "Kargoda"; "delivered" -> "Teslim Edildi"; "cancelled" -> "İptal"
                        "refunded" -> "İade"; else -> order.status
                    }
                    val paymentLabel = when (order.paymentStatus) {
                        "paid" -> "Ödendi"; "pending" -> "Bekliyor"; "failed" -> "Başarısız"
                        "refunded" -> "İade"; else -> order.paymentStatus
                    }
                    Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large, modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                    Text("Sipariş #${order.orderNumber}", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.buldabulColors.ink)
                                    Text(order.createdAt.take(10), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
                                }
                                Text(statusLabel, Modifier.background(MaterialTheme.buldabulColors.brandSoft, MaterialTheme.buldabulShapes.pill).padding(horizontal = 10.dp, vertical = 6.dp), color = MaterialTheme.buldabulColors.brandInk, style = MaterialTheme.typography.labelSmall)
                            }
                            order.items.forEach { item ->
                                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                        Text(item.title, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.buldabulColors.ink)
                                        if (item.variant.isNotBlank()) Text(item.variant, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
                                        Text("${item.quantity} adet", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
                                    }
                                    Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(item.lineTotal), style = MaterialTheme.typography.labelLarge.copy(fontFeatureSettings = "tnum"), color = MaterialTheme.buldabulColors.ink)
                                }
                            }
                            HorizontalDivider(color = MaterialTheme.buldabulColors.line)
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text("Ödeme: $paymentLabel", Modifier.weight(1f), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
                                Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(order.total), style = MaterialTheme.typography.titleMedium.copy(fontFeatureSettings = "tnum"), fontWeight = FontWeight.Bold, color = MaterialTheme.buldabulColors.brandInk)
                            }
                        }
                    }
                }
            }
        }
    }
}
