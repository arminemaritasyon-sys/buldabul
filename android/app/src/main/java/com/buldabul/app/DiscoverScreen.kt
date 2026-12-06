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

private data class VideoEntry(val url:String,val creator:String,val caption:String,val product:String,val price:String,val poster:String)
private val feed = listOf(
 VideoEntry("https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4","Elif Yılmaz","Günlük kombinimin favori parçası","Oversize pamuklu basic tişört","₺449,00","https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700"),
 VideoEntry("https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4","Mert Kaya","Şehir stilinde rahat sneaker seçimi","Günlük şehir sneaker","₺1.249,00","https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"),
 VideoEntry("https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4","Ayşe Demir","Bakım rutinimde kullandıklarım","Işıltılı günlük bakım seti","₺329,00","https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700")
)

@Composable
fun DiscoverScreen(onProduct:()->Unit) {
 val context=LocalContext.current
 val lifecycleOwner=LocalLifecycleOwner.current
 val pager=rememberPagerState(pageCount={feed.size})
 var muted by remember { mutableStateOf(false) }
 var liked by remember { mutableStateOf(false) }
 val player=remember { ExoPlayer.Builder(context).build().apply { repeatMode=Player.REPEAT_MODE_ONE } }
 val preload=remember { ExoPlayer.Builder(context).build().apply { volume=0f; playWhenReady=false } }
 LaunchedEffect(pager.currentPage) {
   liked=false
   player.stop()
   player.setMediaItem(MediaItem.fromUri(feed[pager.currentPage].url))
   player.prepare()
   player.volume=if(muted) 0f else 1f
   player.playWhenReady=true
   val next=(pager.currentPage+1)%feed.size
   preload.stop()
   preload.setMediaItem(MediaItem.fromUri(feed[next].url))
   preload.prepare()
 }
 LaunchedEffect(muted) { player.volume=if(muted) 0f else 1f }
 DisposableEffect(lifecycleOwner) {
   val observer=LifecycleEventObserver { _,event ->
     when(event) {
       Lifecycle.Event.ON_PAUSE -> { player.pause(); preload.pause() }
       Lifecycle.Event.ON_RESUME -> player.play()
       else -> Unit
     }
   }
   lifecycleOwner.lifecycle.addObserver(observer)
   onDispose { lifecycleOwner.lifecycle.removeObserver(observer); player.release(); preload.release() }
 }
 Box(Modifier.fillMaxSize().background(Color.Black)) {
   VerticalPager(state=pager,modifier=Modifier.fillMaxSize()) { page ->
     val item=feed[page]
     Box(Modifier.fillMaxSize()) {
       if(page==pager.currentPage) {
         AndroidView(factory={ ctx ->
           PlayerView(ctx).apply {
             useController=false
             resizeMode=AspectRatioFrameLayout.RESIZE_MODE_ZOOM
             layoutParams=ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT)
           }
         }, update={ view -> view.player=player },modifier=Modifier.fillMaxSize())
       } else {
         coil.compose.AsyncImage(model=item.poster,contentDescription=null,modifier=Modifier.fillMaxSize())
       }
       Box(Modifier.fillMaxSize().pointerInput(page) {
         detectTapGestures(onDoubleTap={ liked=true },onTap={ if(player.isPlaying) player.pause() else player.play() })
       })
       Column(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(start=16.dp,end=88.dp,bottom=28.dp)) {
         Text("@"+item.creator,color=Color.White,fontWeight=androidx.compose.ui.text.font.FontWeight.Bold)
         Text(item.caption,color=Color.White,modifier=Modifier.padding(top=7.dp))
         Surface(color=Color.White,shape=MaterialTheme.shapes.medium,modifier=Modifier.fillMaxWidth().padding(top=12.dp)) {
           Row(verticalAlignment=Alignment.CenterVertically,modifier=Modifier.padding(8.dp)) {
             coil.compose.AsyncImage(model=item.poster,contentDescription=null,modifier=Modifier.size(54.dp))
             Column(Modifier.weight(1f).padding(horizontal=9.dp)) {
               Text(item.product,maxLines=1)
               Text(item.price,color=Color(0xFFE97820))
             }
             TextButton(onClick=onProduct) { Text("Ürünü Gör",color=Color(0xFFE97820)) }
           }
         }
       }
       Column(Modifier.align(Alignment.CenterEnd).padding(end=13.dp),horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(18.dp)) {
         IconButton(onClick={liked=!liked},modifier=Modifier.size(46.dp).background(Color.Black.copy(alpha=.25f),CircleShape)) {
           Icon(if(liked) Icons.Default.Favorite else Icons.Default.FavoriteBorder,null,tint=if(liked) Color.Red else Color.White)
         }
         Text(if(liked) "1.2 B" else "1.1 B",color=Color.White)
         TextButton(onClick={}) { Text("Yorum",color=Color.White) }
         TextButton(onClick={}) { Text("Paylaş",color=Color.White) }
         IconButton(onClick={muted=!muted},modifier=Modifier.background(Color.Black.copy(alpha=.25f),CircleShape)) {
           Icon(if(muted) Icons.Default.VolumeOff else Icons.Default.VolumeUp,null,tint=Color.White)
         }
       }
       Text("${page+1} / ${feed.size}",Modifier.align(Alignment.TopEnd).padding(18.dp),color=Color.White)
     }
   }
 }
}
