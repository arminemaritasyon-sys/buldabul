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
            profile = result; name = result.name; phone = result.phone
        } catch (e: Exception) { if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") onLogin() else error = "Bilgiler yüklenemedi." }
        finally { loading = false }
    }
    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = { TopAppBar(title = { Text("Kişisel Bilgiler", fontWeight = FontWeight.SemiBold) }, navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null) } }, colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)) }
    ) { pad ->
        if (loading) Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = MaterialTheme.buldabulColors.brand) }
        else Column(Modifier.fillMaxSize().padding(pad).padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Surface(color = Color.White, shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedTextField(name, { name = it.take(120) }, modifier = Modifier.fillMaxWidth(), label = { Text("Ad Soyad") }, singleLine = true)
                    OutlinedTextField(profile?.email.orEmpty(), {}, modifier = Modifier.fillMaxWidth(), label = { Text("E-posta") }, singleLine = true, readOnly = true)
                    OutlinedTextField(phone, { phone = it.filter(Char::isDigit).take(15) }, modifier = Modifier.fillMaxWidth(), label = { Text("Telefon") }, singleLine = true)
                    Text("Telefon numarası sipariş iletişimi için kullanılır.", fontSize = 10.sp, color = MaterialTheme.buldabulColors.inkTertiary)
                }
            }
            if (error.isNotBlank()) Text(error, color = Color(0xFFB42318), fontSize = 11.sp)
            Button(onClick = {
                saving = true; error = ""
                scope.launch {
                    try {
                        withContext(Dispatchers.IO) { NeonAuthRepository.saveProfile(context, name.trim(), phone) }
                        val updated = withContext(Dispatchers.IO) { CustomerAccountRepository.profile(context) }
                        onSaved(updated)
                    } catch (e: Exception) { error = when (e.message) { "PHONE_EXISTS" -> "Bu telefon numarası başka bir hesapta kayıtlı."; "INVALID_PHONE" -> "Telefon numarasını kontrol et."; else -> "Bilgiler kaydedilemedi." } }
                    finally { saving = false }
                }
            }, enabled = !saving && name.isNotBlank() && (phone.isBlank() || phone.length >= 10), modifier = Modifier.fillMaxWidth().height(50.dp), colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.buldabulColors.brand)) {
                Text(if (saving) "Kaydediliyor…" else "Değişiklikleri Kaydet", fontWeight = FontWeight.Bold)
            }
        }
    }
}
