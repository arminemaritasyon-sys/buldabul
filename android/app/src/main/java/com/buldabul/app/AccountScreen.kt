package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountScreen(onBack: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var session by remember { mutableStateOf<CustomerSession?>(null) }
    var loading by remember { mutableStateOf(true) }
    var busy by remember { mutableStateOf(false) }
    var registering by remember { mutableStateOf(false) }
    var needsOtp by remember { mutableStateOf(false) }
    var pendingEmail by remember { mutableStateOf("") }
    var otp by remember { mutableStateOf("") }
    var showAddresses by remember { mutableStateOf(false) }
    var showOrders by remember { mutableStateOf(false) }
    var showNotifications by remember { mutableStateOf(false) }
    var showProfile by remember { mutableStateOf(false) }
    var showForgot by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        session = withContext(Dispatchers.IO) {
            NeonAuthRepository.initialize(context)
            NeonAuthRepository.session(context)
        }
        loading = false
    }

    if (showAddresses) {
        AddressScreen(onBack = { showAddresses = false }, onLogin = { showAddresses = false; session = null })
        return
    }
    if (showOrders) {
        OrdersScreen(onBack = { showOrders = false }, onLogin = { showOrders = false; session = null })
        return
    }
    if (showNotifications) {
        NotificationPrefsScreen(onBack = { showNotifications = false }, onLogin = { showNotifications = false; session = null })
        return
    }
    if (showProfile) {
        ProfileEditScreen(onBack = { showProfile = false }, onSaved = { updated -> session = session?.copy(name = updated.name); showProfile = false }, onLogin = { showProfile = false; session = null })
        return
    }
    if (showForgot) {
        PasswordResetScreen(initialEmail = email, onBack = { showForgot = false }, onSuccess = { resetEmail -> email = resetEmail; password = ""; showForgot = false; message = "Şifren güncellendi. Yeni şifrenle giriş yapabilirsin." })
        return
    }

    Scaffold(
        containerColor = Color(0xFFF5F5F5),
        topBar = {
            TopAppBar(title = { Text("Hesabım", fontWeight = FontWeight.SemiBold) }, navigationIcon = {
                IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Geri") }
            }, colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White))
        }
    ) { pad ->
        when {
            loading -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Color(0xFFF27A1A)) }
            session != null -> Column(
                Modifier.fillMaxSize().padding(pad).verticalScroll(rememberScrollState()).padding(22.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Surface(color = Color.White, shape = RoundedCornerShape(18.dp), modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(session!!.name.ifBlank { "Buldabul kullanıcısı" }, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text(session!!.email, color = Color.Gray, style = MaterialTheme.typography.bodyMedium)
                    }
                }
                OutlinedButton(onClick = { showProfile = true }, modifier = Modifier.fillMaxWidth().height(48.dp), shape = RoundedCornerShape(12.dp)) {
                    Text("Kişisel Bilgiler", color = Color(0xFF252525))
                }
                OutlinedButton(onClick = { showOrders = true }, modifier = Modifier.fillMaxWidth().height(48.dp), shape = RoundedCornerShape(12.dp)) {
                    Text("Siparişlerim", color = Color(0xFF252525))
                }
                OutlinedButton(onClick = { showAddresses = true }, modifier = Modifier.fillMaxWidth().height(48.dp), shape = RoundedCornerShape(12.dp)) {
                    Text("Adreslerim", color = Color(0xFF252525))
                }
                OutlinedButton(onClick = { showNotifications = true }, modifier = Modifier.fillMaxWidth().height(48.dp), shape = RoundedCornerShape(12.dp)) {
                    Text("Bildirim Tercihleri", color = Color(0xFF252525))
                }
                Button(
                    onClick = {
                        busy = true
                        scope.launch {
                            withContext(Dispatchers.IO) { NeonAuthRepository.signOut(context) }
                            session = null
                            busy = false
                        }
                    },
                    enabled = !busy,
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF27A1A)),
                    shape = RoundedCornerShape(12.dp)
                ) { Text(if (busy) "Çıkış yapılıyor…" else "Çıkış Yap") }
            }
            else -> Column(
                Modifier.fillMaxSize().padding(pad).verticalScroll(rememberScrollState()).padding(22.dp),
                verticalArrangement = Arrangement.spacedBy(13.dp)
            ) {
                if (needsOtp) {
                    Text("E-posta doğrulaması", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = Color(0xFF252525))
                    Text("\${pendingEmail} adresine gönderilen 6 haneli kodu gir.", color = Color.Gray, style = MaterialTheme.typography.bodyMedium)
                    OutlinedTextField(otp, { otp = it.filter(Char::isDigit).take(6) }, modifier = Modifier.fillMaxWidth(), label = { Text("Doğrulama kodu") }, singleLine = true, shape = RoundedCornerShape(12.dp))
                    if (message.isNotBlank()) Text(message, color = Color(0xFFB42318), style = MaterialTheme.typography.bodySmall)
                    Button(onClick = {
                        busy = true
                        scope.launch {
                            try {
                                withContext(Dispatchers.IO) { NeonAuthRepository.verifyEmail(context, pendingEmail, otp) }
                                withContext(Dispatchers.IO) { NeonAuthRepository.saveProfile(context, name, phone) }
                                session = withContext(Dispatchers.IO) { NeonAuthRepository.session(context) }
                                if (session == null) message = "Doğrulama tamamlandı ancak oturum açılamadı. Giriş yap."
                                else needsOtp = false
                            } catch (_: Exception) { message = "Kod hatalı veya süresi dolmuş. Tekrar kontrol et." }
                            finally { busy = false }
                        }
                    }, enabled = !busy && otp.length == 6, modifier = Modifier.fillMaxWidth().height(52.dp), colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF27A1A)), shape = RoundedCornerShape(12.dp)) {
                        Text(if (busy) "Doğrulanıyor…" else "E-postayı Doğrula")
                    }
                    TextButton(onClick = { needsOtp = false; registering = true; message = ""; otp = "" }, modifier = Modifier.fillMaxWidth()) { Text("Geri dön", color = Color(0xFFF27A1A)) }
                } else {
                    Text(if (registering) "Buldabul'a Katıl" else "Tekrar Hoş Geldin", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = Color(0xFF252525))
                    Text(if (registering) "Hesabını oluştur, alışverişine kaldığın yerden devam et." else "Hesabına giriş yaparak sepetine ve favorilerine ulaş.", color = Color.Gray, style = MaterialTheme.typography.bodyMedium)
                    if (registering) OutlinedTextField(name, { name = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Ad Soyad") }, singleLine = true, shape = RoundedCornerShape(12.dp))
                    if (registering) OutlinedTextField(phone, { phone = it.filter(Char::isDigit).take(15) }, modifier = Modifier.fillMaxWidth(), label = { Text("Telefon (isteğe bağlı)") }, singleLine = true, shape = RoundedCornerShape(12.dp))
                    OutlinedTextField(email, { email = it }, modifier = Modifier.fillMaxWidth(), label = { Text("E-posta") }, singleLine = true, shape = RoundedCornerShape(12.dp))
                    OutlinedTextField(password, { password = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Şifre") }, singleLine = true, visualTransformation = PasswordVisualTransformation(), shape = RoundedCornerShape(12.dp))
                    if (message.isNotBlank()) Text(message, color = Color(0xFFB42318), style = MaterialTheme.typography.bodySmall)
                    Button(
                        onClick = {
                            busy = true
                            message = ""
                            scope.launch {
                                try {
                                    if (registering) {
                                        withContext(Dispatchers.IO) { NeonAuthRepository.signUp(context, name, email, password) }
                                        pendingEmail = email.trim()
                                        needsOtp = true
                                        otp = ""
                                    } else {
                                        session = withContext(Dispatchers.IO) { NeonAuthRepository.signIn(context, email, password) }
                                    }
                                } catch (_: Exception) {
                                    message = if (registering) "Kayıt oluşturulamadı. E-posta adresini kontrol et." else "E-posta veya şifre hatalı."
                                } finally { busy = false }
                            }
                        },
                        enabled = !busy && email.contains("@") && password.length >= 8 && (!registering || name.isNotBlank()),
                        modifier = Modifier.fillMaxWidth().height(52.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF27A1A)),
                        shape = RoundedCornerShape(12.dp)
                    ) { Text(if (busy) "Lütfen bekle…" else if (registering) "Hesap Oluştur" else "Giriş Yap") }
                    TextButton(onClick = { registering = !registering; message = "" }, modifier = Modifier.fillMaxWidth()) {
                        Text(if (registering) "Zaten hesabın var mı? Giriş Yap" else "Hesabın yok mu? Kayıt Ol", color = Color(0xFFF27A1A))
                    }
                    if (!registering) TextButton(onClick = { showForgot = true; message = "" }, modifier = Modifier.fillMaxWidth()) {
                        Text("Şifremi Unuttum", color = Color(0xFFF27A1A))
                    }
                }
            }
        }
    }
}
