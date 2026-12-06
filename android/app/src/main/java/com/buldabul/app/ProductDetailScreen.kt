package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.rememberTransformableState
import androidx.compose.foundation.gestures.transformable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProductDetailScreen(onBack:()->Unit,onCart:()->Unit) {
 val images=listOf("https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900","https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900","https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900")
 val pager=rememberPagerState(pageCount={images.size})
 var color by remember { mutableStateOf("Siyah") }
 var size by remember { mutableStateOf("M") }
 var sheet by remember { mutableStateOf<String?>(null) }
 var zoom by remember { mutableFloatStateOf(1f) }
 val zoomState=rememberTransformableState{scale,_,_->zoom=(zoom*scale).coerceIn(1f,4f)}
 Scaffold(containerColor=Color(0xFFF5F5F5),topBar={
  TopAppBar(title={Text("Ürün Detayı",fontWeight=FontWeight.Bold)},navigationIcon={IconButton(onClick=onBack){Icon(Icons.Default.ArrowBack,null)}},actions={IconButton(onClick={}){Icon(Icons.Default.FavoriteBorder,null)}},colors=TopAppBarDefaults.topAppBarColors(containerColor=Color.White))
 },bottomBar={
  Surface(color=Color.White,shadowElevation=12.dp){Row(Modifier.fillMaxWidth().padding(12.dp),verticalAlignment=Alignment.CenterVertically){
   Column(Modifier.weight(1f)){Text("₺449,00",fontWeight=FontWeight.Bold,color=Color(0xFFF27A1A),style=MaterialTheme.typography.titleLarge);Text("Ücretsiz kargo fırsatı",style=MaterialTheme.typography.labelSmall,color=Color.Gray)}
   Button(onClick={
    val ix=NativeCartStore.items.indexOfFirst{it.id==101&&it.name=="Oversize pamuklu basic tişört"}
    if(ix>=0){val old=NativeCartStore.items[ix];NativeCartStore.items[ix]=old.copy(qty=(old.qty+1).coerceAtMost(old.stock))}
    else NativeCartStore.items.add(CartLine(101,"ELIF STUDIO","Oversize pamuklu basic tişört",images[0],449,599,5,1))
    onCart()
   },colors=ButtonDefaults.buttonColors(containerColor=Color(0xFFF27A1A)),shape=RoundedCornerShape(12.dp)){Icon(Icons.Default.ShoppingCart,null);Text(" Sepete Ekle")}
  }}
 }) { pad ->
  Column(Modifier.fillMaxSize().padding(pad).verticalScroll(rememberScrollState())) {
   Box(Modifier.fillMaxWidth().height(440.dp).background(Color.White)) {
    HorizontalPager(state=pager,modifier=Modifier.fillMaxSize()) { page ->
     AsyncImage(model=images[page],contentDescription="Ürün görseli",modifier=Modifier.fillMaxSize().graphicsLayer(scaleX=zoom,scaleY=zoom).transformable(zoomState).pointerInput(page){detectTapGestures(onDoubleTap={zoom=if(zoom>1f)1f else 2f})})
    }
    Text("${pager.currentPage+1} / ${images.size}",Modifier.align(Alignment.BottomEnd).padding(12.dp).clip(RoundedCornerShape(20.dp)).background(Color.Black.copy(alpha=.55f)).padding(horizontal=10.dp,vertical=5.dp),color=Color.White)
   }
   Column(Modifier.padding(16.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
    Text("ELIF STUDIO",style=MaterialTheme.typography.labelLarge,fontWeight=FontWeight.Bold)
    Text("Oversize pamuklu basic tişört",style=MaterialTheme.typography.titleLarge,fontWeight=FontWeight.Bold)
    Text("₺449,00   ₺599,00",color=Color(0xFFF27A1A),fontWeight=FontWeight.Bold)
    HorizontalDivider()
    Row(verticalAlignment=Alignment.CenterVertically){Text("Renk",Modifier.weight(1f),fontWeight=FontWeight.SemiBold);Text(color,color=Color.Gray)}
    Row(horizontalArrangement=Arrangement.spacedBy(8.dp)){listOf("Siyah","Krem","Pudra").forEach{v->FilterChip(selected=color==v,onClick={color=v},label={Text(v)})}}
    Row(verticalAlignment=Alignment.CenterVertically){Text("Beden",Modifier.weight(1f),fontWeight=FontWeight.SemiBold);TextButton(onClick={sheet="Beden tablosu"}){Text("Beden tablosu")}}
    Row(horizontalArrangement=Arrangement.spacedBy(8.dp)){listOf("S","M","L","XL").forEach{v->FilterChip(selected=size==v,onClick={size=v},label={Text(v)})}}
    HorizontalDivider()
    Text("Ürün Açıklaması",fontWeight=FontWeight.Bold)
    Text("Günlük kullanım için rahat kesim, yumuşak dokulu pamuklu basic tişört.")
    TextButton(onClick={sheet="Yorumlar"}){Text("Yorumları gör  ·  4.8 ★")}
    TextButton(onClick={sheet="Sorular"}){Text("Ürün hakkında soru sor")}
   }
  }
 }
 if(sheet!=null) ModalBottomSheet(onDismissRequest={sheet=null},containerColor=Color.White){Column(Modifier.fillMaxWidth().padding(22.dp),verticalArrangement=Arrangement.spacedBy(12.dp)){Text(sheet!!,style=MaterialTheme.typography.titleLarge,fontWeight=FontWeight.Bold);Text(if(sheet=="Beden tablosu")"S · M · L · XL" else "Bu bölüm için mağaza verileri bağlanacak.");Button(onClick={sheet=null}){Text("Kapat")}}}
}
