package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FavoritesScreen(onBack: () -> Unit, onProduct: (MarketplaceProduct) -> Unit, onLogin: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var favorites by remember { mutableStateOf<List<MarketplaceProduct>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var signedOut by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        try {
            favorites = withContext(Dispatchers.IO) { MarketplaceRepository.favorites(context) }
        } catch (e: Exception) {
            signedOut = e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED"
            if (!signedOut) message = "Favoriler şu anda yüklenemiyor."
        } finally { loading = false }
    }

    Scaffold(
        containerColor = Color(0xFFF5F5F5),
        topBar = {
            TopAppBar(title = { Text("Favorilerim", fontWeight = FontWeight.SemiBold) }, navigationIcon = {
                IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null) }
            }, colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White))
        }
    ) { pad ->
        when {
            loading -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Color(0xFFF27A1A)) }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad).padding(28.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Favorilerini görmek için giriş yap.", color = Color.Gray)
                Button(onClick = onLogin, modifier = Modifier.padding(top = 14.dp), colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF27A1A))) { Text("Giriş Yap") }
            }
            message.isNotBlank() -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { Text(message, color = Color.Gray) }
            favorites.isEmpty() -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { Text("Henüz favori ürünün yok.", color = Color.Gray) }
            else -> LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                modifier = Modifier.fillMaxSize().padding(pad),
                contentPadding = PaddingValues(10.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(favorites, key = { it.id }) { item ->
                    Surface(color = Color.White, shape = RoundedCornerShape(8.dp), modifier = Modifier.clickable { onProduct(item) }) {
                        Column {
                            Box(Modifier.fillMaxWidth().height(190.dp).background(Color(0xFFF1F1F1))) {
                                AsyncImage(model = item.imageUrl, contentDescription = item.name, modifier = Modifier.fillMaxSize())
                                IconButton(
                                    onClick = {
                                        scope.launch {
                                            try {
                                                withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, item.id) }
                                                favorites = favorites.filterNot { it.id == item.id }
                                            } catch (_: Exception) { message = "Favori güncellenemedi." }
                                        }
                                    },
                                    modifier = Modifier.align(Alignment.TopEnd).padding(4.dp).background(Color.White.copy(alpha = .9f), RoundedCornerShape(50))
                                ) { Icon(Icons.Default.Favorite, null, tint = Color(0xFFF27A1A)) }
                            }
                            Column(Modifier.padding(10.dp)) {
                                Text(item.brand, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.labelSmall)
                                Text(item.name, style = MaterialTheme.typography.bodySmall, minLines = 2)
                                Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(item.priceKurus / 100.0), color = Color(0xFFF27A1A), fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }
}
