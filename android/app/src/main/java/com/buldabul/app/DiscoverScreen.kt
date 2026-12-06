package com.buldabul.app

import android.content.Intent
import android.content.Context
import android.view.ViewGroup
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.ChatBubbleOutline
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import com.buldabul.app.ui.components.StoreAvatar
import com.buldabul.app.ui.theme.buldabulColors
import com.buldabul.app.ui.theme.buldabulShapes
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.MediaItem
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.AspectRatioFrameLayout
import androidx.media3.ui.PlayerView
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.first
import java.text.NumberFormat
import java.util.Locale

private val DiscoverOrange = Color(0xFFF27A1A)
private val Context.discoverDataStore by preferencesDataStore(name = "buldabul_discover")
private val DiscoverMutedKey = booleanPreferencesKey("discover_muted")

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DiscoverScreen(onProduct: (MarketplaceProduct) -> Unit, onLogin: () -> Unit = {}) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val scope = rememberCoroutineScope()

    var feed by remember { mutableStateOf<List<MarketplaceVideo>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var failed by remember { mutableStateOf(false) }
    var muted by remember { mutableStateOf(false) }
    var soundPreferenceLoaded by remember { mutableStateOf(false) }
    var interactions by remember { mutableStateOf<Map<String, org.json.JSONObject>>(emptyMap()) }
    var commentsVideo by remember { mutableStateOf<MarketplaceVideo?>(null) }
    var comments by remember { mutableStateOf<List<CustomerVideoComment>>(emptyList()) }
    var commentText by remember { mutableStateOf("") }
    var commentsLoading by remember { mutableStateOf(false) }
    var commentSending by remember { mutableStateOf(false) }
    var showComments by remember { mutableStateOf(false) }
    var toast by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        try { muted = context.discoverDataStore.data.first()[DiscoverMutedKey] ?: false } catch (_: Exception) { muted = false }
        soundPreferenceLoaded = true
    }
    LaunchedEffect(Unit) {
        try { feed = withContext(Dispatchers.IO) { MarketplaceRepository.videos() } }
        catch (_: Exception) { failed = true }
        finally { loading = false }
    }
    LaunchedEffect(feed) {
        if (feed.isNotEmpty()) {
            try { interactions = withContext(Dispatchers.IO) { CustomerAccountRepository.videoInteractions(context, feed.map { it.id }) } }
            catch (_: Exception) { interactions = emptyMap() }
        }
    }

    val pager = rememberPagerState(pageCount = { feed.size })
    val player = remember { ExoPlayer.Builder(context).build().apply {
        setAudioAttributes(AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_MOVIE).build(), true)
        repeatMode = Player.REPEAT_MODE_ONE
    } }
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
            if (next in feed.indices && feed[next].videoUrl.isNotBlank()) {
                preload.setMediaItem(MediaItem.fromUri(feed[next].videoUrl))
                preload.prepare()
            }
        }
    }
    LaunchedEffect(muted, soundPreferenceLoaded) {
        if (soundPreferenceLoaded) {
            context.discoverDataStore.edit { it[DiscoverMutedKey] = muted }
            player.volume = if (muted) 0f else 1f
        }
    }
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

    fun toggleLike(video: MarketplaceVideo) {
        val old = interactions[video.id]
        val liked = old?.optBoolean("liked") ?: false
        scope.launch {
            try {
                val result = withContext(Dispatchers.IO) { CustomerAccountRepository.updateVideoInteraction(context, video.id, if (liked) "unlike" else "like") }
                interactions = interactions + (video.id to result)
            } catch (e: Exception) {
                if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") onLogin()
                else toast = "Beğeni kaydedilemedi."
            }
        }
    }

    fun toggleSave(video: MarketplaceVideo) {
        val old = interactions[video.id]
        val saved = old?.optBoolean("saved") ?: false
        scope.launch {
            try {
                val result = withContext(Dispatchers.IO) { CustomerAccountRepository.updateVideoInteraction(context, video.id, if (saved) "unsave" else "save") }
                interactions = interactions + (video.id to result)
                toast = if (saved) "Kaydedilenlerden çıkarıldı" else "Video kaydedildi"
            } catch (e: Exception) {
                if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") onLogin()
                else toast = "Video kaydedilemedi."
            }
        }
    }

    fun openComments(video: MarketplaceVideo) {
        commentsVideo = video
        commentText = ""
        showComments = true
        commentsLoading = true
        scope.launch {
            try { comments = withContext(Dispatchers.IO) { CustomerAccountRepository.videoComments(context, video.id) } }
            catch (_: Exception) { comments = emptyList() }
            finally { commentsLoading = false }
        }
    }

    fun sendShare(video: MarketplaceVideo) {
        try {
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, "Buldabul'da bu videoya göz at: https://buldabul-production.up.railway.app/kesfet?video=" + video.id)
            }
            context.startActivity(Intent.createChooser(intent, "Videoyu paylaş"))
        } catch (_: Exception) { toast = "Paylaşım açılamadı." }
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
                val stats = interactions[item.id]
                val liked = stats?.optBoolean("liked") ?: false
                val saved = stats?.optBoolean("saved") ?: false
                var heartBurst by remember(item.id) { mutableStateOf(false) }
                val heartScale by animateFloatAsState(if (heartBurst) 1f else .45f, label = "like-heart-scale")
                var progress by remember(item.id) { mutableFloatStateOf(0f) }
                var duration by remember(item.id) { mutableFloatStateOf(1f) }

                LaunchedEffect(page, pager.currentPage) {
                    if (page == pager.currentPage) {
                        while (true) {
                            val total = player.duration
                            if (total > 0) {
                                duration = total.toFloat()
                                progress = (player.currentPosition.toFloat() / total.toFloat()).coerceIn(0f, 1f)
                            }
                            delay(250)
                        }
                    }
                }
                LaunchedEffect(heartBurst) {
                    if (heartBurst) { delay(650); heartBurst = false }
                }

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
                    Box(Modifier.fillMaxSize().pointerInput(page, pager.currentPage, liked) {
                        detectTapGestures(onDoubleTap = {
                            if (!liked) toggleLike(item)
                            heartBurst = true
                        }, onTap = { if (page == pager.currentPage) { if (player.isPlaying) player.pause() else player.play() } })
                    })
                    Box(
                        Modifier.align(Alignment.TopCenter).fillMaxWidth().statusBarsPadding()
                            .height(84.dp).background(
                                Brush.verticalGradient(listOf(Color.Black.copy(alpha = .68f), Color.Transparent))
                            )
                    ) {
                        Row(
                            Modifier.align(Alignment.Center).padding(top = 4.dp),
                            horizontalArrangement = Arrangement.spacedBy(22.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Takip Ettiklerim", color = Color.White.copy(alpha = .72f), style = MaterialTheme.typography.titleMedium)
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("Sana Özel", color = Color.White, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Spacer(Modifier.height(7.dp))
                                Box(Modifier.width(34.dp).height(2.dp).clip(CircleShape).background(DiscoverOrange))
                            }
                        }
                        IconButton(onClick = { muted = !muted }, modifier = Modifier.align(Alignment.CenterEnd).padding(end = 8.dp)) {
                            Icon(if (muted) Icons.Default.VolumeOff else Icons.Default.VolumeUp, null, tint = Color.White)
                        }
                    }

                    AnimatedVisibility(visible = heartBurst, modifier = Modifier.align(Alignment.Center)) {
                        Icon(Icons.Default.Favorite, null, tint = Color.White, modifier = Modifier.size(92.dp).graphicsLayer { scaleX = heartScale; scaleY = heartScale; alpha = (heartScale - .35f).coerceIn(0f, 1f) })
                    }

                    Column(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(start = 16.dp, end = 88.dp, bottom = 28.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(com.buldabul.app.util.displayStoreName(item.creatorName), color = Color.White, fontWeight = FontWeight.Bold, maxLines = 1)
                            Spacer(Modifier.width(7.dp))
                            com.buldabul.app.util.displayHandle(item.handle)?.let { Text(it, color = Color.White.copy(alpha = .75f), style = MaterialTheme.typography.labelSmall) }
                        }
                        if (item.caption.isNotBlank()) Text(item.caption, color = Color.White, modifier = Modifier.padding(top = 7.dp), maxLines = 3)
                        item.product?.let { product ->
                            Surface(color = Color(0x99101014), shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth().padding(top = 12.dp), border = androidx.compose.foundation.BorderStroke(1.dp, Color.White.copy(alpha = .12f))) {
                                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(8.dp)) {
                                    AsyncImage(model = product.imageUrl, contentDescription = null, modifier = Modifier.size(54.dp).clip(RoundedCornerShape(7.dp)))
                                    Column(Modifier.weight(1f).padding(horizontal = 9.dp)) {
                                        Text(product.name, maxLines = 1, style = MaterialTheme.typography.bodySmall, color = Color.White)
                                        Text(NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(product.priceKurus / 100.0), color = Color.White, style = MaterialTheme.typography.labelLarge)
                                    }
                                    Button(onClick = { onProduct(product) }, colors = ButtonDefaults.buttonColors(containerColor = DiscoverOrange), shape = CircleShape, contentPadding = PaddingValues(horizontal = 12.dp, vertical = 7.dp)) { Text("Sepete Ekle", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.SemiBold) }
                                }
                            }
                        }
                    }

                    Column(Modifier.align(Alignment.CenterEnd).padding(end = 12.dp, bottom = 14.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        StoreAvatar(item.creatorName, null, modifier = Modifier.border(2.dp, Color.White, CircleShape), size = 48.dp)
                        IconButton(onClick = { toggleLike(item) }, modifier = Modifier.size(48.dp)) {
                            Icon(if (liked) Icons.Default.Favorite else Icons.Default.FavoriteBorder, null, tint = if (liked) Color(0xFFFF4B65) else Color.White)
                        }
                        Text((stats?.optInt("likeCount") ?: 0).let { if (it > 0) it.toString() else "Beğen" }, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        IconButton(onClick = { openComments(item) }, modifier = Modifier.size(46.dp).background(Color.Black.copy(alpha = .28f), CircleShape)) {
                            Icon(Icons.Default.ChatBubbleOutline, null, tint = Color.White)
                        }
                        Text((stats?.optInt("commentCount") ?: 0).let { if (it > 0) it.toString() else "Yorum" }, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        IconButton(onClick = { toggleSave(item) }, modifier = Modifier.size(46.dp).background(Color.Black.copy(alpha = .28f), CircleShape)) {
                            Icon(if (saved) Icons.Default.Bookmark else Icons.Default.BookmarkBorder, null, tint = Color.White)
                        }
                        IconButton(onClick = { sendShare(item) }, modifier = Modifier.size(46.dp).background(Color.Black.copy(alpha = .28f), CircleShape)) {
                            Icon(Icons.Default.Share, null, tint = Color.White)
                        }
                        IconButton(onClick = { muted = !muted }, modifier = Modifier.size(46.dp).background(Color.Black.copy(alpha = .28f), CircleShape)) {
                            Icon(if (muted) Icons.Default.VolumeOff else Icons.Default.VolumeUp, null, tint = Color.White)
                        }
                    }

                    if (page == pager.currentPage) {
                        LinearProgressIndicator(
                            progress = { progress },
                            modifier = Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(2.dp)
                                .pointerInput(duration) {
                                    detectTapGestures { position ->
                                        val fraction = (position.x / size.width).coerceIn(0f, 1f)
                                        progress = fraction
                                        if (duration > 1f) player.seekTo((fraction * duration).toLong())
                                    }
                                }
                                .pointerInput(duration) {
                                    detectDragGestures { change, _ ->
                                        val fraction = (change.position.x / size.width).coerceIn(0f, 1f)
                                        progress = fraction
                                        if (duration > 1f) player.seekTo((fraction * duration).toLong())
                                        change.consume()
                                    }
                                },
                            color = Color.White,
                            trackColor = Color.White.copy(alpha = .24f)
                        )
                    }
                    
                }
            }
        }
        if (toast.isNotBlank()) {
            Surface(Modifier.align(Alignment.BottomCenter).padding(bottom = 22.dp), color = Color.Black.copy(alpha = .78f), shape = RoundedCornerShape(18.dp)) {
                Text(toast, Modifier.padding(horizontal = 16.dp, vertical = 10.dp), color = Color.White, fontSize = 11.sp)
            }
        }
    }

    if (showComments && commentsVideo != null) {
        ModalBottomSheet(onDismissRequest = { showComments = false }, containerColor = Color.White, shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp), scrimColor = Color.Black.copy(alpha = .4f), dragHandle = { Box(Modifier.padding(top = 12.dp, bottom = 8.dp).width(36.dp).height(4.dp).clip(CircleShape).background(Color(0xFFD9D9E0))) }) {
            Column(Modifier.fillMaxWidth().heightIn(max = 560.dp).padding(horizontal = 16.dp)) {
                Text("Yorumlar", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF252525))
                Spacer(Modifier.height(12.dp))
                when {
                    commentsLoading -> Box(Modifier.fillMaxWidth().height(150.dp), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = DiscoverOrange) }
                    comments.isEmpty() -> Box(Modifier.fillMaxWidth().height(120.dp), contentAlignment = Alignment.Center) { Text("Henüz yorum yok. İlk yorumu sen yaz.", color = Color.Gray, fontSize = 12.sp) }
                    else -> androidx.compose.foundation.lazy.LazyColumn(Modifier.weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        items(comments, key = { it.id }) { comment ->
                            Column {
                                Text(comment.author, fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color(0xFF333333))
                                Text(comment.body, fontSize = 12.sp, color = Color(0xFF555555), modifier = Modifier.padding(top = 3.dp))
                            }
                        }
                    }
                }
                Row(Modifier.fillMaxWidth().padding(top = 12.dp, bottom = 22.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(commentText, { commentText = it.take(2000) }, modifier = Modifier.weight(1f), placeholder = { Text("Yorum yaz…", fontSize = 12.sp) }, maxLines = 3)
                    Spacer(Modifier.width(8.dp))
                    Button(onClick = {
                        val video = commentsVideo ?: return@Button
                        if (commentText.isBlank() || commentSending) return@Button
                        commentSending = true
                        val body = commentText.trim()
                        scope.launch {
                            try {
                                withContext(Dispatchers.IO) { CustomerAccountRepository.updateVideoInteraction(context, video.id, "comment", body) }
                                commentText = ""
                                comments = withContext(Dispatchers.IO) { CustomerAccountRepository.videoComments(context, video.id) }
                                val refreshed = withContext(Dispatchers.IO) { CustomerAccountRepository.videoInteractions(context, listOf(video.id)) }
                                interactions = interactions + refreshed
                            } catch (e: Exception) {
                                if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") onLogin() else toast = "Yorum gönderilemedi."
                            } finally { commentSending = false }
                        }
                    }, enabled = commentText.isNotBlank() && !commentSending, colors = ButtonDefaults.buttonColors(containerColor = DiscoverOrange), contentPadding = PaddingValues(horizontal = 13.dp, vertical = 12.dp)) {
                        Text(if (commentSending) "…" else "Gönder", fontSize = 11.sp)
                    }
                }
            }
        }
    }
}
