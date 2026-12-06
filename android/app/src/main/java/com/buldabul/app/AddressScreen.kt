package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.buldabul.app.ui.components.AppButton
import com.buldabul.app.ui.components.AppInput
import com.buldabul.app.ui.components.AppToggle
import com.buldabul.app.ui.components.EmptyState
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddressScreen(onBack: () -> Unit, onLogin: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var addresses by remember { mutableStateOf<List<CustomerAddress>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var signedOut by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    var editorOpen by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<CustomerAddress?>(null) }
    var busy by remember { mutableStateOf(false) }

    fun reload() {
        scope.launch {
            loading = true
            try {
                addresses = withContext(Dispatchers.IO) { CustomerAccountRepository.addresses(context) }
                signedOut = false
            } catch (e: Exception) {
                signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"
                if (!signedOut) message = "Adresler yüklenemedi."
            } finally { loading = false }
        }
    }
    LaunchedEffect(Unit) { reload() }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(
                title = { Text("Adreslerim", style = MaterialTheme.typography.headlineSmall) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.bg)
            )
        }
    ) { pad ->
        when {
            loading -> Column(Modifier.fillMaxSize().padding(pad).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                repeat(3) { Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large) { Box(Modifier.fillMaxWidth().height(112.dp).padding(16.dp).background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.medium)) } }
            }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Adreslerini görmek için giriş yap", "Teslimat adreslerin hesabında saklanır.", "Giriş Yap", onLogin)
            }
            else -> LazyColumn(
                Modifier.fillMaxSize().padding(pad),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    AppButton(
                        "Yeni adres ekle",
                        modifier = Modifier.fillMaxWidth(),
                        onClick = { editing = null; editorOpen = true }
                    )
                }
                if (message.isNotBlank()) item { Text(message, color = MaterialTheme.buldabulColors.danger, style = MaterialTheme.typography.bodySmall) }
                if (addresses.isEmpty()) {
                    item {
                        EmptyState("Henüz kayıtlı adresin yok", "İlk adresini ekleyerek teslimatını kolaylaştır.", "Adres ekle", onClick = { editing = null; editorOpen = true })
                    }
                } else {
                    items(addresses, key = { it.id }, contentType = { "address-card" }) { address ->
                        Surface(color = MaterialTheme.buldabulColors.surface, shape = MaterialTheme.buldabulShapes.large, modifier = Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(address.title + " · " + address.recipientName, modifier = Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, color = MaterialTheme.buldabulColors.ink)
                                    if (address.isDefault) Text("VARSAYILAN", Modifier.background(MaterialTheme.buldabulColors.brandSoft, MaterialTheme.buldabulShapes.pill).padding(horizontal = 9.dp, vertical = 5.dp), color = MaterialTheme.buldabulColors.brandInk, style = MaterialTheme.typography.labelSmall)
                                }
                                Text(address.phone, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkTertiary)
                                Text(listOf(address.neighborhood, address.district, address.city).filter { it.isNotBlank() }.joinToString(" / "), style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium, color = MaterialTheme.buldabulColors.ink)
                                Text(address.addressLine, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.buldabulColors.inkSecondary)
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                                    TextButton(onClick = { editing = address; editorOpen = true }) {
                                        Icon(Icons.Default.Edit, null, modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(4.dp))
                                        Text("Düzenle")
                                    }
                                    TextButton(onClick = {
                                        busy = true
                                        scope.launch {
                                            try {
                                                withContext(Dispatchers.IO) { CustomerAccountRepository.deleteAddress(context, address.id) }
                                                reload()
                                            } catch (_: Exception) { message = "Adres silinemedi." }
                                            finally { busy = false }
                                        }
                                    }, enabled = !busy) {
                                        Icon(Icons.Default.DeleteOutline, null, tint = MaterialTheme.buldabulColors.inkTertiary, modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(4.dp))
                                        Text("Sil", color = MaterialTheme.buldabulColors.inkTertiary)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (editorOpen) {
        ModalBottomSheet(
            onDismissRequest = { editorOpen = false },
            containerColor = MaterialTheme.buldabulColors.surface,
            shape = MaterialTheme.buldabulShapes.sheet,
            scrimColor = Color.Black.copy(alpha = .4f),
            dragHandle = { Box(Modifier.padding(top = 12.dp, bottom = 8.dp).width(36.dp).height(4.dp).background(Color(0xFFD9D9E0), MaterialTheme.buldabulShapes.pill)) }
        ) {
            if (message.isNotBlank()) Text(message, Modifier.padding(horizontal = 20.dp), color = MaterialTheme.buldabulColors.danger, style = MaterialTheme.typography.bodySmall)
            AddressEditor(
                initial = editing,
                busy = busy,
                onCancel = { editorOpen = false },
                onSave = { value ->
                    busy = true
                    scope.launch {
                        try {
                            withContext(Dispatchers.IO) { CustomerAccountRepository.saveAddress(context, value) }
                            editorOpen = false
                            message = ""
                            reload()
                        } catch (_: Exception) { message = "Adres kaydedilemedi. Bilgileri kontrol et." }
                        finally { busy = false }
                    }
                }
            )
        }
    }
}

@Composable
private fun AddressEditor(initial: CustomerAddress?, busy: Boolean, onCancel: () -> Unit, onSave: (CustomerAddress) -> Unit) {
    var title by remember(initial?.id) { mutableStateOf(initial?.title ?: "Ev") }
    var name by remember(initial?.id) { mutableStateOf(initial?.recipientName ?: "") }
    var phone by remember(initial?.id) { mutableStateOf(initial?.phone ?: "") }
    var city by remember(initial?.id) { mutableStateOf(initial?.city ?: "") }
    var district by remember(initial?.id) { mutableStateOf(initial?.district ?: "") }
    var neighborhood by remember(initial?.id) { mutableStateOf(initial?.neighborhood ?: "") }
    var line by remember(initial?.id) { mutableStateOf(initial?.addressLine ?: "") }
    var postal by remember(initial?.id) { mutableStateOf(initial?.postalCode ?: "") }
    var isDefault by remember(initial?.id) { mutableStateOf(initial?.isDefault ?: false) }

    Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(if (initial == null) "Yeni Adres" else "Adresi Düzenle", style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.buldabulColors.ink)
        AppInput(title, { title = it.take(40) }, "Adres başlığı")
        AppInput(name, { name = it }, "Ad Soyad")
        AppInput(phone, { phone = it.filter(Char::isDigit).take(15) }, "Telefon")
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            AppInput(city, { city = it }, "İl", modifier = Modifier.weight(1f))
            AppInput(district, { district = it }, "İlçe", modifier = Modifier.weight(1f))
        }
        AppInput(neighborhood, { neighborhood = it }, "Mahalle")
        AppInput(line, { line = it }, "Açık adres", minLines = 3, singleLine = false)
        AppInput(postal, { postal = it.take(10) }, "Posta kodu (isteğe bağlı)")
        Row(Modifier.fillMaxWidth().background(MaterialTheme.buldabulColors.surfaceMuted, MaterialTheme.buldabulShapes.medium).padding(horizontal = 14.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("Varsayılan adresim", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.buldabulColors.ink)
            AppToggle(isDefault, { isDefault = it })
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            AppButton("Vazgeç", onClick = onCancel, modifier = Modifier.weight(1f), secondary = true, enabled = !busy)
            AppButton(
                if (busy) "Kaydediliyor…" else "Kaydet",
                modifier = Modifier.weight(1f),
                enabled = !busy && name.isNotBlank() && phone.length >= 10 && city.isNotBlank() && district.isNotBlank() && line.isNotBlank(),
                onClick = {
                    onSave(CustomerAddress(initial?.id ?: "", title.trim().ifBlank { "Ev" }, name.trim(), phone, city.trim(), district.trim(), neighborhood.trim(), line.trim(), postal.trim(), isDefault))
                }
            )
        }
    }
}
