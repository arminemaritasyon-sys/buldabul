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
import androidx.compose.ui.unit.dp
import com.buldabul.app.ui.components.AppButton
import com.buldabul.app.ui.components.AppInput
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileEditScreen(onBack: () -> Unit, onSaved: (CustomerProfile) -> Unit, onLogin: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var profile by remember { mutableStateOf<CustomerProfile?>(null) }
    var name by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(true) }
    var saving by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        try {
            val result = withContext(Dispatchers.IO) { CustomerAccountRepository.profile(context) }
            profile = result
            name = result.name
            phone = result.phone
        } catch (e: Exception) {
            if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") onLogin()
            else error = "Bilgiler yüklenemedi."
        } finally { loading = false }
    }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(
                title = { Text("Kişisel Bilgiler", style = MaterialTheme.typography.headlineSmall) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.bg)
            )
        }
    ) { pad ->
        when {
            loading -> Column(Modifier.fillMaxSize().padding(pad).padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                repeat(3) { Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large) { Box(Modifier.fillMaxWidth().height(64.dp).padding(16.dp).background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.medium)) } }
            }
            else -> Column(Modifier.fillMaxSize().padding(pad).padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large, modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        AppInput(name, { name = it.take(120) }, "Ad Soyad")
                        Column(Modifier.fillMaxWidth().background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.medium).padding(horizontal = 14.dp, vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text("E-posta", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.buldabulColors.inkTertiary)
                            Text(profile?.email.orEmpty(), style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.buldabulColors.ink)
                        }
                        AppInput(phone, { phone = it.filter(Char::isDigit).take(15) }, "Telefon")
                        Text("Telefon numarası sipariş iletişimi için kullanılır.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
                    }
                }
                if (error.isNotBlank()) Text(error, color = MaterialTheme.buldabulColors.danger, style = MaterialTheme.typography.bodySmall)
                AppButton(
                    text = if (saving) "Kaydediliyor…" else "Değişiklikleri Kaydet",
                    modifier = Modifier.fillMaxWidth(),
                    enabled = !saving && name.isNotBlank() && (phone.isBlank() || phone.length >= 10),
                    onClick = {
                        saving = true
                        error = ""
                        scope.launch {
                            try {
                                withContext(Dispatchers.IO) { NeonAuthRepository.saveProfile(context, name.trim(), phone) }
                                val updated = withContext(Dispatchers.IO) { CustomerAccountRepository.profile(context) }
                                onSaved(updated)
                            } catch (e: Exception) {
                                error = when (e.message) {
                                    "PHONE_EXISTS" -> "Bu telefon numarası başka bir hesapta kayıtlı."
                                    "INVALID_PHONE" -> "Telefon numarasını kontrol et."
                                    else -> "Bilgiler kaydedilemedi."
                                }
                            } finally { saving = false }
                        }
                    }
                )
            }
        }
    }
}
