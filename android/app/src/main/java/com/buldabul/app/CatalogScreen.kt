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
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Sort
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage

private data class CatalogCard(val id:Int,val brand:String,val name:String,val price:String,val image:String,val tag:String)
private val catalogCards=listOf(
 CatalogCard(1,"ELIF STUDIO","Oversize pamuklu basic tişört","₺449,00","https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600","ÇOK SATAN"),
 CatalogCard(2,"NOVA","Günlük şehir sneaker","₺1.249,00","https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600","YENİ"),
 CatalogCard(3,"MIRA","Günlük omuz çantası","₺1.149,00","https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600",""),
 CatalogCard(4,"SOUNDUP","Kablosuz kulaklık","₺799,00","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600","İNDİRİM"),
 CatalogCard(5,"DENİZ HOME","Minimal dekoratif vazo","₺599,00","https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600",""),
 CatalogCard(6,"VISTA","Retro güneş gözlüğü","₺599,00","https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600",""),
 CatalogCard(7,"MOMENT","Minimal kol saati","₺899,00","https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",""),
 CatalogCard(8,"PIXEL","Akıllı masa lambası","₺999,00","https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600","")
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CatalogScreen(category:String,onBack:()->Unit,onProduct:()->Unit) {
 var query by remember { mutableStateOf("") }
 var sheet by remember { mutableStateOf<String?>(null) }
 var freeShipping by remember { mutableStateOf(false) }
 var videoOnly by remember { mutableStateOf(false) }
 var sort by remember { mutableStateOf("Önerilen") }
 val normalized=query.lowercase().replace("ı","i").replace("ğ","g").replace("ü","u").replace("ş","s").replace("ö","o").replace("ç","c")
 val visible=catalogCards.filter{it.name.lowercase().replace("ı","i").replace("ğ","g").replace("ü","u").replace("ş","s").replace("ö","o").replace("ç","c").contains(normalized)}
 Scaffold(containerColor=Color(0xFFF5F5F5),topBar={
  TopAppBar(title={Text(category,fontWeight=FontWeight.Bold)},navigationIcon={IconButton(onClick=onBack){Icon(Icons.Default.ArrowBack,null)}},colors=TopAppBarDefaults.topAppBarColors(containerColor=Color.White))
 }) { pad ->
  Column(Modifier.fillMaxSize().padding(pad)) {
   OutlinedTextField(query,{query=it},modifier=Modifier.fillMaxWidth().background(Color.White).padding(horizontal=12.dp,vertical=8.dp),placeholder={Text("Ürün veya marka ara")},leadingIcon={Icon(Icons.Default.Search,null)},singleLine=true,shape=RoundedCornerShape(24.dp))
   Row(Modifier.fillMaxWidth().background(Color.White).padding(horizontal=12.dp,vertical=7.dp),horizontalArrangement=Arrangement.spacedBy(8.dp)) {
    OutlinedButton(onClick={sheet="Filtrele"},modifier=Modifier.weight(1f)){Icon(Icons.Default.FilterList,null);Text("Filtrele")}
    OutlinedButton(onClick={sheet="Sırala"},modifier=Modifier.weight(1f)){Icon(Icons.Default.Sort,null);Text(sort)}
   }
   Text("${visible.size} ürün listeleniyor",Modifier.padding(horizontal=14.dp,vertical=9.dp),color=Color.Gray,style=MaterialTheme.typography.labelMedium)
   LazyVerticalGrid(columns=GridCells.Fixed(2),modifier=Modifier.fillMaxSize(),contentPadding=PaddingValues(10.dp),horizontalArrangement=Arrangement.spacedBy(10.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
    items(visible) { item ->
     Surface(color=Color.White,shape=RoundedCornerShape(12.dp),modifier=Modifier.clickable(onClick=onProduct)) {
      Column {
       Box { AsyncImage(model=item.image,contentDescription=item.name,modifier=Modifier.fillMaxWidth().height(190.dp));if(item.tag.isNotEmpty())Text(item.tag,Modifier.align(Alignment.TopStart).padding(8.dp).background(Color(0xFFF27A1A),RoundedCornerShape(4.dp)).padding(5.dp),color=Color.White,style=MaterialTheme.typography.labelSmall) }
       Column(Modifier.padding(10.dp)) { Text(item.brand,style=MaterialTheme.typography.labelSmall,fontWeight=FontWeight.Bold);Text(item.name,minLines=2,style=MaterialTheme.typography.bodySmall);Text(item.price,color=Color(0xFFF27A1A),fontWeight=FontWeight.Bold,modifier=Modifier.padding(top=5.dp)) }
      }
     }
    }
   }
  }
 }
 if(sheet!=null) ModalBottomSheet(onDismissRequest={sheet=null},containerColor=Color.White) {
  Column(Modifier.fillMaxWidth().padding(20.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
   Text(sheet!!,style=MaterialTheme.typography.titleLarge,fontWeight=FontWeight.Bold)
   if(sheet=="Filtrele") {
    Row(verticalAlignment=Alignment.CenterVertically){Text("Ücretsiz kargo",Modifier.weight(1f));Switch(freeShipping,{freeShipping=it})}
    Row(verticalAlignment=Alignment.CenterVertically){Text("Videolu ürünler",Modifier.weight(1f));Switch(videoOnly,{videoOnly=it})}
    Button(onClick={sheet=null},modifier=Modifier.fillMaxWidth()){Text("Sonuçları göster")}
   } else listOf("Önerilen","En çok satanlar","Fiyat: Artan","Fiyat: Azalan","En yeniler").forEach{TextButton(onClick={sort=it;sheet=null}){Text(it)}}
  }
 }
}
