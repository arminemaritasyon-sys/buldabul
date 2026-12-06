package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StoreScreen(handle: String, onBack: () -> Unit, onProduct: (MarketplaceProduct) -> Unit, onDiscover: () -> Unit = {}) {
    var store by remember { mutableStateOf<MarketplaceStore?>(null) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf(false) }
    var videos by remember { mutableStateOf<List<MarketplaceVideo>>(emptyList()) }
    var selectedTab by remember { mutableStateOf("Ürünler") }
    LaunchedEffect(handle) {
        loading = true
        error = false
        try {
            store = withContext(Dispatchers.IO) { MarketplaceRepository.store(handle) }
            videos = withContext(Dispatchers.IO) { MarketplaceRepository.videos().filter { it.handle == handle } }
        } catch (_: Exception) { error = true; store = null }
        finally { loading = false }
    }
    Scaffold(
        containerColor = Color(0xFFF5F5F5),
        topBar = {
            TopAppBar(title = { Text(store?.name ?: "Mağaza", fontWeight = FontWeight.SemiBold, fontSize = 16.sp) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null) } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White))
        }
    ) { pad ->
        when {
            loading -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Color(0xFFF27A1A)) }
            error || store == null -> Box(Modifier.fillMaxSize().padding(pad), contentAlignment = Alignment.Center) { Text("Mağaza bilgileri yüklenemedi.", color = Color.Gray) }
            else -> Column(Modifier.fillMaxSize().padding(pad)) {
                LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(bottom = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(maxLineSpan) }) {
                        Column(Modifier.fillMaxWidth().background(Color.White)) {
                            if (store!!.cover.isNotBlank()) AsyncImage(model = store!!.cover, contentDescription = null, modifier = Modifier.fillMaxWidth().height(145.dp), contentScale = ContentScale.Crop)
                            Row(Modifier.fillMaxWidth().padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                                AsyncImage(model = store!!.avatar, contentDescription = store!!.name, modifier = Modifier.size(68.dp).clip(CircleShape).background(Color(0xFFF1F1F1)), contentScale = ContentScale.Crop)
                                Column(Modifier.weight(1f).padding(start = 12.dp)) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(store!!.name, fontSize = 17.sp, fontWeight = FontWeight.Bold, color = Color(0xFF252525))
                                        if (store!!.verified) Icon(Icons.Default.Verified, null, tint = Color(0xFFF27A1A), modifier = Modifier.padding(start = 4.dp).size(16.dp))
                                    }
                                    Text("@${store!!.handle}", fontSize = 11.sp, color = Color.Gray)
                                    Text("${store!!.products.size} ürün", fontSize = 11.sp, color = Color.Gray, modifier = Modifier.padding(top = 4.dp))
                                }
                            }
                            if (store!!.bio.isNotBlank()) Text(store!!.bio, Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), fontSize = 12.sp, color = Color(0xFF555555), lineHeight = 18.sp)
                            HorizontalDivider(color = Color(0xFFF0F0F0))
                            Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                                listOf("Ürünler", "Videolar").forEach { tab ->
                                    Column(Modifier.clickable { selectedTab = tab }.padding(vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(tab, fontSize = 12.sp, fontWeight = if (selectedTab == tab) FontWeight.Bold else FontWeight.Medium, color = if (selectedTab == tab) Color(0xFFF27A1A) else Color.Gray)
                                        if (selectedTab == tab) Spacer(Modifier.padding(top = 5.dp).width(26.dp).height(2.dp).background(Color(0xFFF27A1A)))
                                    }
                                }
                            }
                        }
                    }
                    if (selectedTab == "Ürünler") items(store!!.products, key = { it.id }) { product ->
                        Surface(color = Color.White, shape = RoundedCornerShape(8.dp), modifier = Modifier.padding(horizontal = 6.dp).clickable { onProduct(product) }) {
                            Column {
                                AsyncImage(model = product.imageUrl, contentDescription = product.name, modifier = Modifier.fillMaxWidth().height(180.dp).background(Color(0xFFF2F2F2)), contentScale = ContentScale.Crop)
                                Column(Modifier.padding(9.dp)) {
                                    Text(product.brand, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                    Text(product.name, fontSize = 11.sp, color = Color(0xFF555555), maxLines = 2, minLines = 2, overflow = TextOverflow.Ellipsis)
                                    Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(product.priceKurus / 100.0), Modifier.padding(top = 5.dp), color = Color(0xFFF27A1A), fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                }
                            }
                        }
                    }
                    if (selectedTab == "Ürünler" && store!!.products.isEmpty()) item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(maxLineSpan) }) {
                        Box(Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) { Text("Bu mağazada henüz yayınlanmış ürün yok.", color = Color.Gray) }
                    }
                    if (selectedTab == "Videolar") items(videos, key = { it.id }) { video ->
                        Column(Modifier.padding(horizontal = 6.dp).clip(RoundedCornerShape(8.dp)).background(Color.White).clickable { onDiscover() }) {
                            AsyncImage(model = video.posterUrl, contentDescription = video.caption, modifier = Modifier.fillMaxWidth().height(190.dp), contentScale = ContentScale.Crop)
                            Text(video.caption, Modifier.padding(9.dp), fontSize = 10.sp, maxLines = 2, color = Color(0xFF555555))
                        }
                    }
                    if (selectedTab == "Videolar" && videos.isEmpty()) item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(maxLineSpan) }) {
                        Box(Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) { Text("Bu mağazada henüz yayınlanmış video yok.", color = Color.Gray) }
                    }
                }
            }
        }
    }
}
