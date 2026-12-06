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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage

private val favoriteCatalog=listOf(
 CatalogCard(1,"ELIF STUDIO","Oversize pamuklu basic tişört","₺449,00","https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600",""),
 CatalogCard(2,"NOVA","Günlük şehir sneaker","₺1.249,00","https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",""),
 CatalogCard(3,"MIRA","Günlük omuz çantası","₺1.149,00","https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600","")
)
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FavoritesScreen(onBack:()->Unit,onProduct:()->Unit) {
 var favorites by remember { mutableStateOf(favoriteCatalog.map{it.id}.toSet()) }
 Scaffold(containerColor=Color(0xFFF5F5F5),topBar={TopAppBar(title={Text("Favorilerim",fontWeight=FontWeight.Bold)},navigationIcon={IconButton(onClick=onBack){Icon(Icons.Default.ArrowBack,null)}},colors=TopAppBarDefaults.topAppBarColors(containerColor=Color.White))}) { pad ->
  val list=favoriteCatalog.filter{favorites.contains(it.id)}
  if(list.isEmpty()) Box(Modifier.fillMaxSize().padding(pad),contentAlignment=Alignment.Center){Text("Henüz favori ürünün yok.",color=Color.Gray)}
  else LazyVerticalGrid(columns=GridCells.Fixed(2),modifier=Modifier.fillMaxSize().padding(pad),contentPadding=PaddingValues(10.dp),horizontalArrangement=Arrangement.spacedBy(10.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
   items(list){item->Surface(color=Color.White,shape=RoundedCornerShape(12.dp),modifier=Modifier.clickable(onClick=onProduct)){Column{
    Box{AsyncImage(model=item.image,contentDescription=item.name,modifier=Modifier.fillMaxWidth().height(190.dp));IconButton(onClick={favorites=favorites-item.id},modifier=Modifier.align(Alignment.TopEnd)){Icon(Icons.Default.Favorite,null,tint=Color(0xFFF27A1A))}}
    Column(Modifier.padding(10.dp)){Text(item.brand,fontWeight=FontWeight.Bold,style=MaterialTheme.typography.labelSmall);Text(item.name,style=MaterialTheme.typography.bodySmall);Text(item.price,color=Color(0xFFF27A1A),fontWeight=FontWeight.Bold)}
   }}}
  }
 }
}
