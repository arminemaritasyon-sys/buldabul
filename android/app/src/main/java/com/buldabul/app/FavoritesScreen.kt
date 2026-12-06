package com.buldabul.app

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.background
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.buldabul.app.ui.components.EmptyState
import com.buldabul.app.ui.components.ProductCard
import com.buldabul.app.ui.components.ProductSkeletonRow
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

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
        } finally {
            loading = false
        }
    }

    Scaffold(
        containerColor = MaterialTheme.buldabulColors.bg,
        topBar = {
            TopAppBar(
                title = { Text("Favorilerim", style = MaterialTheme.typography.headlineSmall) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, "Geri") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.buldabulColors.bg)
            )
        }
    ) { pad ->
        when {
            loading -> LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                modifier = Modifier.fillMaxSize().padding(pad),
                contentPadding = PaddingValues(16.dp),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
                verticalArrangement = Arrangement.spacedBy(18.dp)
            ) {
                items(4) {
                    Column {
                        Box(Modifier.fillMaxWidth().aspectRatio(4f / 5f).clip(MaterialTheme.buldabulShapes.card).background(MaterialTheme.buldabulColors.surfaceMuted))
                        Spacer(Modifier.height(8.dp))
                        Box(Modifier.fillMaxWidth(.6f).height(11.dp).clip(MaterialTheme.buldabulShapes.pill).background(MaterialTheme.buldabulColors.surfaceMuted))
                        Spacer(Modifier.height(8.dp))
                        Box(Modifier.fillMaxWidth().height(14.dp).clip(MaterialTheme.buldabulShapes.pill).background(MaterialTheme.buldabulColors.surfaceMuted))
                    }
                }
            }
            signedOut -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Favorilerini görmek için giriş yap", "Kaydettiğin ürünler hesabında seni bekliyor.", "Giriş Yap", onLogin)
            }
            message.isNotBlank() -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) {
                Text(message, color = MaterialTheme.buldabulColors.inkSecondary)
            }
            favorites.isEmpty() -> Column(Modifier.fillMaxSize().padding(pad), verticalArrangement = Arrangement.Center) {
                EmptyState("Henüz favorin yok", "Beğendiğin ürünleri kalp simgesiyle kaydedebilirsin.", "Alışverişe dön", onBack)
            }
            else -> LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                modifier = Modifier.fillMaxSize().padding(pad),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
                verticalArrangement = Arrangement.spacedBy(22.dp)
            ) {
                items(favorites, key = { it.id }, contentType = { "favorite-product" }) { item ->
                    ProductCard(
                        product = item,
                        isFavorite = true,
                        onClick = { onProduct(item) },
                        onFavorite = {
                            scope.launch {
                                try {
                                    withContext(Dispatchers.IO) { MarketplaceRepository.toggleFavorite(context, item.id) }
                                    favorites = favorites.filterNot { it.id == item.id }
                                } catch (_: Exception) {
                                    message = "Favori güncellenemedi."
                                }
                            }
                        },
                        onAdd = { onProduct(item) }
                    )
                }
            }
        }
    }
}
