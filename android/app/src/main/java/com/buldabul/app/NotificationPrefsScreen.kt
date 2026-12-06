package com.buldabul.app

import com.buldabul.app.ui.theme.buldabulColors
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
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
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotificationPrefsScreen(onBack: () -> Unit, onLogin: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var loading by remember { mutableStateOf(true) }
    var signedOut by remember { mutableStateOf(false) }
    var saving by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }
    var priceDrop by remember { mutableStateOf(true) }
    var backInStock by remember { mutableStateOf(true) }
    var newVideo by remember { mutableStateOf(true) }
    var marketingEmail by remember { mutableStateOf(false) }
    var marketingSms by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        try {
            val p = withContext(Dispatchers.IO) { CustomerAccountRepository.notificationPrefs(context) }
            priceDrop = p.optBoolean("priceDrop", true)
            backInStock = p.optBoolean("backInStock", true)
            newVideo = p.optBoolean("newVideo", true)
            marketingEmail = p.optBoolean("marketingEmail", false)
            marketingSms = p.optBoolean("marketingSms", false)
        } catch (e: Exception) { signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"; if (!signedOut) error = "Tercihler yüklenemedi." }
        finally { loading = false }
    }

    fun save(nextPriceDrop: Boolean? = null, nextBackInStock: Boolean? = null, nextNewVideo: Boolean? = null, nextMarketingEmail: Boolean? = null, nextMarketingSms: Boolean? = null) {
        saving = true
        error = ""
        val values = JSONObject().put("priceDrop", nextPriceDrop ?: priceDrop).put("backInStock", nextBackInStock ?: backInStock).put("newVideo", nextNewVideo ?: newVideo).put("marketingEmail", nextMarketingEmail ?: marketingEmail).put("marketingSms", nextMarketingSms ?: marketingSms)
        scope.launch {
            try { withContext(Dispatchers.IO) { CustomerAccountRepository.updateNotificationPrefs(context, values) } }
            catch (_: Exception) { error = "Tercihler kaydedilemedi." }
            finally { saving = false }
        }
    }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = { TopAppBar(title = { Text("Bildirim Tercihleri", fontWeight = FontWeight.SemiBold) }, navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null) } }, colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)) }
    ) { pad ->
        when {
            loading -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = MaterialTheme.buldabulColors.brand) }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Bildirim tercihlerini yönetmek için giriş yap.")
                Button(onClick = onLogin, modifier = Modifier.padding(top = 12.dp), colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.buldabulColors.brand)) { Text("Giriş Yap") }
            }
            else -> Column(Modifier.fillMaxSize().padding(pad).padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Alışveriş bildirimleri", fontSize = 14.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 4.dp))
                PreferenceRow("Fiyat düşüşleri", "Favorilerindeki ürünler indirime girdiğinde", priceDrop) { priceDrop = it; save(nextPriceDrop = it) }
                PreferenceRow("Stok bildirimleri", "Tükenen ürünler yeniden stoklandığında", backInStock) { backInStock = it; save(nextBackInStock = it) }
                PreferenceRow("Yeni videolar", "Takip ettiğin mağazalar yeni video paylaştığında", newVideo) { newVideo = it; save(nextNewVideo = it) }
                Spacer(Modifier.height(8.dp))
                Text("Kampanya ve duyurular", fontSize = 14.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 4.dp))
                PreferenceRow("E-posta", "Kampanya ve özel fırsat e-postaları", marketingEmail) { marketingEmail = it; save(nextMarketingEmail = it) }
                PreferenceRow("SMS", "Kampanya ve özel fırsat SMS'leri", marketingSms) { marketingSms = it; save(nextMarketingSms = it) }
                if (saving) LinearProgressIndicator(Modifier.fillMaxWidth(), color = MaterialTheme.buldabulColors.brand)
                if (error.isNotBlank()) Text(error, color = Color(0xFFB42318), fontSize = 11.sp)
                Text("Tercihler hesabına kaydedilir. Anlık bildirim gönderimi, cihaz bildirim izni ve bildirim servisinin etkin olmasına bağlıdır.", color = MaterialTheme.buldabulColors.inkTertiary, fontSize = 10.sp, lineHeight = 15.sp)
            }
        }
    }
}

@Composable
private fun PreferenceRow(title: String, subtitle: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Surface(color = Color.White, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
        Row(Modifier.padding(horizontal = 14.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(title, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = MaterialTheme.buldabulColors.ink)
                Text(subtitle, fontSize = 10.sp, color = MaterialTheme.buldabulColors.inkTertiary)
            }
            Switch(checked, onChange, colors = SwitchDefaults.colors(checkedThumbColor = Color.White, checkedTrackColor = MaterialTheme.buldabulColors.brand))
        }
    }
}
