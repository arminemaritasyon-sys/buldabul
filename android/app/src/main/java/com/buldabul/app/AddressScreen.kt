package com.buldabul.app

import com.buldabul.app.ui.theme.buldabulColors
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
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
import androidx.compose.ui.unit.sp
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
            try { addresses = withContext(Dispatchers.IO) { CustomerAccountRepository.addresses(context) }; signedOut = false }
            catch (e: Exception) { signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"; if (!signedOut) message = "Adresler yüklenemedi." }
            finally { loading = false }
        }
    }
    LaunchedEffect(Unit) { reload() }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(title = { Text("Adreslerim", fontWeight = FontWeight.SemiBold) }, navigationIcon = {
                IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null) }
            }, colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White))
        },
        floatingActionButton = {
            if (!signedOut) FloatingActionButton(onClick = { editing = null; editorOpen = true }, containerColor = MaterialTheme.buldabulColors.brand, contentColor = Color.White) {
                Icon(Icons.Default.Add, contentDescription = "Adres ekle")
            }
        }
    ) { pad ->
        when {
            loading -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = MaterialTheme.buldabulColors.brand) }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad).padding(28.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Adreslerini görmek için giriş yap.", color = MaterialTheme.buldabulColors.inkTertiary)
                Button(onClick = onLogin, modifier = Modifier.padding(top = 14.dp), colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.buldabulColors.brand)) { Text("Giriş Yap") }
            }
            addresses.isEmpty() -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Henüz kayıtlı adresin yok.", color = MaterialTheme.buldabulColors.inkTertiary)
                    TextButton(onClick = { editing = null; editorOpen = true }) { Text("İlk adresini ekle", color = MaterialTheme.buldabulColors.brand) }
                }
            }
            else -> LazyColumn(Modifier.fillMaxSize().padding(pad), contentPadding = PaddingValues(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (message.isNotBlank()) item { Text(message, color = Color(0xFFB42318), fontSize = 11.sp) }
                items(addresses, key = { it.id }) { address ->
                    Surface(color = Color.White, shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(address.title+" · "+address.recipientName, modifier = Modifier.weight(1f), fontWeight = FontWeight.Bold, color = MaterialTheme.buldabulColors.ink)
                                if (address.isDefault) Text("VARSAYILAN", color = MaterialTheme.buldabulColors.brand, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                            }
                            Text(address.phone, fontSize = 12.sp, color = MaterialTheme.buldabulColors.inkTertiary)
                            Text(listOf(address.neighborhood, address.district, address.city).filter { it.isNotBlank() }.joinToString(" / "), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Text(address.addressLine, fontSize = 12.sp, color = MaterialTheme.buldabulColors.inkSecondary)
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                                TextButton(onClick = { editing = address; editorOpen = true }) { Icon(Icons.Default.Edit, null, modifier = Modifier.size(16.dp)); Spacer(Modifier.width(4.dp)); Text("Düzenle") }
                                TextButton(onClick = {
                                    busy = true
                                    scope.launch { try { withContext(Dispatchers.IO) { CustomerAccountRepository.deleteAddress(context, address.id) }; reload() } catch (_: Exception) { message = "Adres silinemedi." } finally { busy = false } }
                                }, enabled = !busy) { Icon(Icons.Default.DeleteOutline, null, tint = MaterialTheme.buldabulColors.inkTertiary, modifier = Modifier.size(16.dp)); Spacer(Modifier.width(4.dp)); Text("Sil", color = MaterialTheme.buldabulColors.inkTertiary) }
                            }
                        }
                    }
                }
            }
        }
    }

    if (editorOpen) {
        ModalBottomSheet(onDismissRequest = { editorOpen = false }, containerColor = Color.White) {
            Column {
                if (message.isNotBlank()) Text(message, Modifier.padding(horizontal = 20.dp, vertical = 6.dp), color = Color(0xFFB42318), fontSize = 11.sp)
                AddressEditor(
                initial = editing,
                busy = busy,
                onCancel = { editorOpen = false },
                onSave = { value ->
                    busy = true
                    scope.launch {
                        try { withContext(Dispatchers.IO) { CustomerAccountRepository.saveAddress(context, value) }; editorOpen = false; message = ""; reload() }
                        catch (_: Exception) { message = "Adres kaydedilemedi. Bilgileri kontrol et." }
                        finally { busy = false }
                    }
                }
            )
            }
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
        Text(if (initial == null) "Yeni Adres" else "Adresi Düzenle", fontSize = 19.sp, fontWeight = FontWeight.Bold)
        OutlinedTextField(title, { title = it.take(40) }, modifier = Modifier.fillMaxWidth(), label = { Text("Adres Başlığı (Ev, İş vb.)") }, singleLine = true)
        OutlinedTextField(name, { name = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Ad Soyad") }, singleLine = true)
        OutlinedTextField(phone, { phone = it.filter(Char::isDigit).take(15) }, modifier = Modifier.fillMaxWidth(), label = { Text("Telefon") }, singleLine = true)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(city, { city = it }, modifier = Modifier.weight(1f), label = { Text("İl") }, singleLine = true)
            OutlinedTextField(district, { district = it }, modifier = Modifier.weight(1f), label = { Text("İlçe") }, singleLine = true)
        }
        OutlinedTextField(neighborhood, { neighborhood = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Mahalle") }, singleLine = true)
        OutlinedTextField(line, { line = it }, modifier = Modifier.fillMaxWidth(), label = { Text("Açık Adres") }, minLines = 3)
        OutlinedTextField(postal, { postal = it.take(10) }, modifier = Modifier.fillMaxWidth(), label = { Text("Posta Kodu (isteğe bağlı)") }, singleLine = true)
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Varsayılan adresim", modifier = Modifier.weight(1f), fontSize = 13.sp)
            Checkbox(isDefault, { isDefault = it }, colors = CheckboxDefaults.colors(checkedColor = MaterialTheme.buldabulColors.brand))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton(onClick = onCancel, modifier = Modifier.weight(1f), enabled = !busy) { Text("Vazgeç") }
            Button(onClick = {
                onSave(CustomerAddress(initial?.id ?: "", title.trim().ifBlank { "Ev" }, name.trim(), phone, city.trim(), district.trim(), neighborhood.trim(), line.trim(), postal.trim(), isDefault))
            }, modifier = Modifier.weight(1f), enabled = !busy && name.isNotBlank() && phone.length >= 10 && city.isNotBlank() && district.isNotBlank() && line.isNotBlank(), colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.buldabulColors.brand)) {
                Text(if (busy) "Kaydediliyor…" else "Kaydet")
            }
        }
    }
}
