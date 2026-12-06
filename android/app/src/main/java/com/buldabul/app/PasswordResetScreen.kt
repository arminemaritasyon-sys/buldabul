package com.buldabul.app

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.buldabul.app.ui.components.AppButton
import com.buldabul.app.ui.components.AppInput
import com.buldabul.app.ui.theme.buldabulColors
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PasswordResetScreen(initialEmail: String, onBack: () -> Unit, onSuccess: (String) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var email by remember { mutableStateOf(initialEmail) }
    var otp by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var confirm by remember { mutableStateOf("") }
    var step by remember { mutableIntStateOf(1) }
    var busy by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(
                title = { Text("Şifremi Unuttum", style = MaterialTheme.typography.headlineSmall) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.bg)
            )
        }
    ) { pad ->
        Column(Modifier.fillMaxSize().padding(pad).verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text(
                when (step) {
                    1 -> "E-posta adresine doğrulama kodu göndereceğiz."
                    2 -> "$email adresine gönderilen 6 haneli kodu gir."
                    else -> "Yeni şifreni belirle."
                },
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.buldabulColors.inkSecondary
            )
            when (step) {
                1 -> AppInput(email, { email = it }, "E-posta")
                2 -> {
                    AppInput(otp, { otp = it.filter(Char::isDigit).take(6) }, "6 haneli kod")
                    TextButton(
                        onClick = {
                            busy = true
                            scope.launch {
                                try {
                                    withContext(Dispatchers.IO) { NeonAuthRepository.requestPasswordReset(context, email) }
                                    message = "Yeni kod gönderildi."
                                } catch (_: Exception) { message = "Kod gönderilemedi." }
                                finally { busy = false }
                            }
                        },
                        enabled = !busy
                    ) { Text("Kodu tekrar gönder", color = MaterialTheme.buldabulColors.brandInk) }
                }
                else -> {
                    AppInput(password, { password = it }, "Yeni şifre", password = true)
                    AppInput(confirm, { confirm = it }, "Yeni şifre (tekrar)", password = true)
                }
            }
            if (message.isNotBlank()) Text(message, color = MaterialTheme.buldabulColors.danger, style = MaterialTheme.typography.bodySmall)
            AppButton(
                text = if (busy) "Lütfen bekle…" else when (step) { 1 -> "Kod Gönder"; 2 -> "Devam Et"; else -> "Şifreyi Güncelle" },
                modifier = Modifier.fillMaxWidth(),
                enabled = !busy && when (step) { 1 -> email.contains("@"); 2 -> otp.length == 6; else -> password.isNotBlank() && confirm.isNotBlank() },
                onClick = {
                    busy = true
                    message = ""
                    scope.launch {
                        try {
                            when (step) {
                                1 -> {
                                    if (!email.contains("@")) throw IllegalStateException("INVALID_EMAIL")
                                    withContext(Dispatchers.IO) { NeonAuthRepository.requestPasswordReset(context, email) }
                                    step = 2
                                }
                                2 -> {
                                    if (otp.length != 6) throw IllegalStateException("INVALID_OTP")
                                    step = 3
                                }
                                else -> {
                                    if (password.length < 8 || password.none { it.isLetter() } || password.none { it.isDigit() }) throw IllegalStateException("INVALID_PASSWORD")
                                    if (password != confirm) throw IllegalStateException("PASSWORD_MISMATCH")
                                    withContext(Dispatchers.IO) { NeonAuthRepository.resetPasswordWithOtp(context, email, otp, password) }
                                    onSuccess(email)
                                }
                            }
                        } catch (e: Exception) {
                            message = when (e.message) {
                                "INVALID_EMAIL" -> "Geçerli bir e-posta adresi gir."
                                "INVALID_OTP" -> "6 haneli kodu gir."
                                "INVALID_PASSWORD" -> "Şifre en az 8 karakter, harf ve rakam içermeli."
                                "PASSWORD_MISMATCH" -> "Şifreler eşleşmiyor."
                                else -> "İşlem tamamlanamadı. Kodu ve bilgileri kontrol et."
                            }
                        } finally { busy = false }
                    }
                }
            )
        }
    }
}
