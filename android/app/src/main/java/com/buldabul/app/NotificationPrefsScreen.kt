package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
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
import com.buldabul.app.ui.components.AppToggle
import com.buldabul.app.ui.components.EmptyState
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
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
            val prefs = withContext(Dispatchers.IO) { CustomerAccountRepository.notificationPrefs(context) }
            priceDrop = prefs.optBoolean("priceDrop", true)
            backInStock = prefs.optBoolean("backInStock", true)
            newVideo = prefs.optBoolean("newVideo", true)
            marketingEmail = prefs.optBoolean("marketingEmail", false)
            marketingSms = prefs.optBoolean("marketingSms", false)
        } catch (e: Exception) {
            signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"
            if (!signedOut) error = "Tercihler yüklenemedi."
        } finally { loading = false }
    }

    fun save(nextPriceDrop: Boolean? = null, nextBackInStock: Boolean? = null, nextNewVideo: Boolean? = null, nextMarketingEmail: Boolean? = null, nextMarketingSms: Boolean? = null) {
        saving = true
        error = ""
        val values = JSONObject()
            .put("priceDrop", nextPriceDrop ?: priceDrop)
            .put("backInStock", nextBackInStock ?: backInStock)
            .put("newVideo", nextNewVideo ?: newVideo)
            .put("marketingEmail", nextMarketingEmail ?: marketingEmail)
            .put("marketingSms", nextMarketingSms ?: marketingSms)
        scope.launch {
            try { withContext(Dispatchers.IO) { CustomerAccountRepository.updateNotificationPrefs(context, values) } }
            catch (_: Exception) { error = "Tercihler kaydedilemedi." }
            finally { saving = false }
        }
    }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(
                title = { Text("Bildirim Tercihleri", style = MaterialTheme.typography.headlineSmall) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.bg)
            )
        }
    ) { pad ->
        when {
            loading -> Column(Modifier.fillMaxSize().padding(pad).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                repeat(5) { Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large) { Box(Modifier.fillMaxWidth().height(76.dp).padding(16.dp).background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.medium)) } }
            }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Bildirim tercihlerini yönetmek için giriş yap", "Ayarların hesabınla birlikte saklanır.", "Giriş Yap", onLogin)
            }
            else -> Column(Modifier.fillMaxSize().padding(pad).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Alışveriş bildirimleri", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.buldabulColors.ink)
                PreferenceRow("Fiyat düşüşleri", "Favorilerindeki ürünler indirime girdiğinde", priceDrop) { priceDrop = it; save(nextPriceDrop = it) }
                PreferenceRow("Stok bildirimleri", "Tükenen ürünler yeniden stoklandığında", backInStock) { backInStock = it; save(nextBackInStock = it) }
                PreferenceRow("Yeni videolar", "Takip ettiğin mağazalar yeni video paylaştığında", newVideo) { newVideo = it; save(nextNewVideo = it) }
                Spacer(Modifier.height(8.dp))
                Text("Kampanya ve duyurular", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.buldabulColors.ink)
                PreferenceRow("E-posta", "Kampanya ve özel fırsat e-postaları", marketingEmail) { marketingEmail = it; save(nextMarketingEmail = it) }
                PreferenceRow("SMS", "Kampanya ve özel fırsat SMS'leri", marketingSms) { marketingSms = it; save(nextMarketingSms = it) }
                if (saving) LinearProgressIndicator(modifier = Modifier.fillMaxWidth().height(2.dp), color = MaterialTheme.buldabulColors.brand, trackColor = MaterialTheme.buldabulColors.line)
                if (error.isNotBlank()) Text(error, color = MaterialTheme.buldabulColors.danger, style = MaterialTheme.typography.bodySmall)
                Text("Tercihler hesabına kaydedilir. Anlık bildirimler, cihaz izinleri ve bildirim servisinin etkin olmasına bağlıdır.", color = MaterialTheme.buldabulColors.inkTertiary, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}

@Composable
private fun PreferenceRow(title: String, subtitle: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large, modifier = Modifier.fillMaxWidth()) {
        Row(Modifier.padding(horizontal = 16.dp, vertical = 15.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(title, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.buldabulColors.ink)
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
            }
            AppToggle(checked, onChange)
        }
    }
}
