package com.buldabul.app

import android.view.ViewGroup
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.AspectRatioFrameLayout
import androidx.media3.ui.PlayerView
import coil.compose.AsyncImage
import java.text.NumberFormat
import java.util.Locale

@Composable
fun DiscoverScreen(onProduct: (MarketplaceProduct) -> Unit) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var feed by remember { mutableStateOf<List<MarketplaceVideo>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var failed by remember { mutableStateOf(false) }
    var muted by remember { mutableStateOf(false) }
    var likedIds by remember { mutableStateOf(setOf<String>()) }
    LaunchedEffect(Unit) {
        try { feed = MarketplaceRepository.videos() } catch (_: Exception) { failed = true }
        loading = false
    }
    val pager = rememberPagerState(pageCount = { feed.size })
    val player = remember { ExoPlayer.Builder(context).build().apply { repeatMode = Player.REPEAT_MODE_ONE } }
    val preload = remember { ExoPlayer.Builder(context).build().apply { volume = 0f; playWhenReady = false } }

    LaunchedEffect(pager.currentPage, feed) {
        if (feed.isEmpty() || pager.currentPage !in feed.indices) {
            player.pause()
        } else {
            player.stop()
            player.setMediaItem(MediaItem.fromUri(feed[pager.currentPage].videoUrl))
            player.prepare()
            player.volume = if (muted) 0f else 1f
            player.playWhenReady = true
            val next = pager.currentPage + 1
            preload.stop()
            if (next in feed.indices) {
                preload.setMediaItem(MediaItem.fromUri(feed[next].videoUrl))
                preload.prepare()
            }
        }
    }
    LaunchedEffect(muted) { player.volume = if (muted) 0f else 1f }
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> { player.pause(); preload.pause() }
                Lifecycle.Event.ON_RESUME -> if (feed.isNotEmpty()) player.play()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            player.release()
            preload.release()
        }
    }

    Box(Modifier.fillMaxSize().background(Color.Black)) {
        when {
            loading -> CircularProgressIndicator(Modifier.align(Alignment.Center), color = Color.White)
            feed.isEmpty() -> Column(Modifier.align(Alignment.Center).padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(if (failed) "Videolar şu anda yüklenemiyor." else "Henüz yayınlanmış mağaza videosu yok.", color = Color.White)
                Text("Yayınlanan gerçek mağaza videoları burada gösterilir.", Modifier.padding(top = 8.dp), color = Color.White.copy(alpha = .65f), style = MaterialTheme.typography.bodySmall)
            }
            else -> VerticalPager(state = pager, modifier = Modifier.fillMaxSize()) { page ->
                val item = feed[page]
                val liked = likedIds.contains(item.id)
                Box(Modifier.fillMaxSize()) {
                    if (page == pager.currentPage) {
                        AndroidView(factory = { ctx ->
                            PlayerView(ctx).apply {
                                useController = false
                                resizeMode = AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                                layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                            }
                        }, update = { it.player = player }, modifier = Modifier.fillMaxSize())
                    } else if (item.posterUrl.isNotBlank()) {
                        AsyncImage(model = item.posterUrl, contentDescription = null, modifier = Modifier.fillMaxSize())
                    }
                    Box(Modifier.fillMaxSize().pointerInput(page, pager.currentPage) {
                        detectTapGestures(onDoubleTap = {
                            likedIds = if (liked) likedIds - item.id else likedIds + item.id
                        }, onTap = { if (page == pager.currentPage) { if (player.isPlaying) player.pause() else player.play() } })
                    })
                    Column(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(start = 16.dp, end = 88.dp, bottom = 28.dp)) {
                        Text("@${item.handle}", color = Color.White, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                        Text(item.creatorName, color = Color.White.copy(alpha = .9f), style = MaterialTheme.typography.labelSmall)
                        if (item.caption.isNotBlank()) Text(item.caption, color = Color.White, modifier = Modifier.padding(top = 7.dp))
                        item.product?.let { product ->
                            Surface(color = Color.White, shape = MaterialTheme.shapes.medium, modifier = Modifier.fillMaxWidth().padding(top = 12.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(8.dp)) {
                                    AsyncImage(model = product.imageUrl, contentDescription = null, modifier = Modifier.size(54.dp))
                                    Column(Modifier.weight(1f).padding(horizontal = 9.dp)) {
                                        Text(product.name, maxLines = 1, style = MaterialTheme.typography.bodySmall)
                                        Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(product.priceKurus / 100.0), color = Color(0xFFE97820), style = MaterialTheme.typography.labelLarge)
                                    }
                                    TextButton(onClick = { onProduct(product) }) { Text("Ürünü Gör", color = Color(0xFFE97820)) }
                                }
                            }
                        }
                    }
                    Column(Modifier.align(Alignment.CenterEnd).padding(end = 13.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(18.dp)) {
                        IconButton(onClick = { likedIds = if (liked) likedIds - item.id else likedIds + item.id }, modifier = Modifier.size(46.dp).background(Color.Black.copy(alpha = .25f), CircleShape)) {
                            Icon(if (liked) Icons.Default.Favorite else Icons.Default.FavoriteBorder, null, tint = if (liked) Color.Red else Color.White)
                        }
                        Text(if (liked) "Beğenildi" else "Beğen", color = Color.White, style = MaterialTheme.typography.labelSmall)
                        IconButton(onClick = { muted = !muted }, modifier = Modifier.background(Color.Black.copy(alpha = .25f), CircleShape)) {
                            Icon(if (muted) Icons.Default.VolumeOff else Icons.Default.VolumeUp, null, tint = Color.White)
                        }
                    }
                    Text("${page + 1} / ${feed.size}", Modifier.align(Alignment.TopEnd).padding(18.dp), color = Color.White)
                }
            }
        }
    }
}
