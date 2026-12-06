package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage

private val Orange = Color(0xFFF27A1A)
private val Ink = Color(0xFF252525)
private data class HomeProduct(val title:String,val brand:String,val price:String,val image:String,val tag:String="")
private val products = listOf(
    HomeProduct("Günlük Sneaker","NOVA","₺1.249,90","https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600","İÇERİK ÜRETİCİSİ"),
    HomeProduct("Minimal Kol Saati","MOMENT","₺899,00","https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600","%25 İNDİRİM"),
    HomeProduct("Oversize Basic Tişört","ELIF STUDIO","₺449,90","https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600","KARGO BEDAVA"),
    HomeProduct("Kadın Günlük Ayakkabı","URBAN","₺1.399,00","https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600","İÇERİK ÜRETİCİSİ"),
    HomeProduct("Kablosuz Kulaklık","SOUNDUP","₺799,90","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600","%25 İNDİRİM"),
    HomeProduct("Kompakt Fotoğraf Makinesi","PIXEL","₺2.499,00","https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600","KARGO BEDAVA"),
    HomeProduct("Retro Güneş Gözlüğü","VISTA","₺599,00","https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600","İÇERİK ÜRETİCİSİ"),
    HomeProduct("Şık Omuz Çantası","MIRA","₺1.149,00","https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600","%25 İNDİRİM"),
    HomeProduct("Deri Görünümlü Çanta","MIRA","₺999,00","https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600","KARGO BEDAVA"),
    HomeProduct("Anında Baskı Kamera","PIXEL","₺2.899,00","https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600","İÇERİK ÜRETİCİSİ"),
    HomeProduct("Sportif Sneaker","NOVA","₺1.199,00","https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600","%25 İNDİRİM"),
    HomeProduct("Klasik Saat","MOMENT","₺1.049,00","https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600","KARGO BEDAVA")
)
private val categories = listOf("Kadın","Erkek","Anne & Çocuk","Ev & Yaşam","Süpermarket","Kozmetik","Ayakkabı & Çanta","Elektronik","Spor & Outdoor","Saat & Aksesuar")
private val creators = listOf("Elif Yılmaz","Mert Kaya","Ayşe Demir","Deniz Aksoy","Selin Aras","Kaan Yıldız","Melis Can","Berkay Şen")
private val creatorImages = listOf(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
    "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200"
)
private val categoryImages = listOf(
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=200",
    "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=200",
    "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=200",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=200",
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200",
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200",
    "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=200",
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=200",
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=200",
    "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=200"
)

@Composable
fun HomeScreen() {
    var selected by remember { mutableStateOf("Ana Sayfa") }
    Column(Modifier.fillMaxSize()) {
        Box(Modifier.weight(1f)) {
            when(selected) {
                "Keşfet" -> DiscoverScreen(onProduct={ selected="Ürün" })
                "Sepet" -> CartScreen(onBack={selected="Ana Sayfa"})
                "Favoriler" -> SimpleDestination("Favorilerim","Kaydettiğin ürünler burada listelenecek.",onBack={selected="Ana Sayfa"})
                "Hesabım" -> SimpleDestination("Hesabım","Giriş yaparak hesabını yönetebilirsin.",onBack={selected="Ana Sayfa"})
                "Ürün" -> SimpleDestination("Ürün Detayı","Ürün bilgileri ve satın alma seçenekleri.",onBack={selected="Keşfet"})
                else -> if(categories.contains(selected)) CatalogScreen(selected,onBack={selected="Ana Sayfa"},onProduct={selected="Ürün"}) else HomeMainContent(onNavigate={selected=it})
            }
        }
        NavigationBar(containerColor=Color.White, tonalElevation=6.dp) {
            val tabs=listOf("Ana Sayfa","Keşfet","Favoriler","Sepet","Hesabım")
            val icons=listOf(Icons.Default.Home,Icons.Default.Explore,Icons.Default.FavoriteBorder,Icons.Default.ShoppingCart,Icons.Default.PersonOutline)
            tabs.forEachIndexed { i,tab -> NavigationBarItem(selected=selected==tab,onClick={selected=tab},icon={Icon(icons[i],null)},label={Text(tab,fontSize=9.sp)},colors=NavigationBarItemDefaults.colors(selectedIconColor=Orange,selectedTextColor=Orange,indicatorColor=Color(0xFFFFF0E5))) }
        }
    }
}

@Composable private fun SimpleDestination(title:String,subtitle:String,onBack:()->Unit) {
    Column(Modifier.fillMaxSize().background(Color(0xFFF5F5F5)).padding(22.dp),verticalArrangement=Arrangement.Center,horizontalAlignment=Alignment.CenterHorizontally) {
        Text(title,fontSize=26.sp,fontWeight=FontWeight.Bold,color=Ink)
        Text(subtitle,Modifier.padding(top=10.dp,bottom=24.dp),color=Color.Gray)
        Button(onClick=onBack,colors=ButtonDefaults.buttonColors(containerColor=Orange)) { Text("Ana sayfaya dön") }
    }
}

@Composable private fun HomeMainContent(onNavigate:(String)->Unit) {
    var query by remember { mutableStateOf("") }
    var cart by remember { mutableIntStateOf(0) }
    var selected by remember { mutableStateOf("Ana Sayfa") }
    Column(Modifier.fillMaxSize().background(Color(0xFFF5F5F5))) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            Box(Modifier.fillMaxWidth().background(Orange).padding(vertical=8.dp), contentAlignment=Alignment.Center) {
                Text("14:00'a kadar verilen siparişler aynı gün kargoda", color=Color.White, fontSize=11.sp, fontWeight=FontWeight.Medium)
            }
            Row(Modifier.fillMaxWidth().background(Color.White).padding(horizontal=16.dp, vertical=13.dp), verticalAlignment=Alignment.CenterVertically) {
                Text("Buldabul", color=Ink, fontSize=29.sp, fontWeight=FontWeight.Black, letterSpacing=(-1.8).sp)
                Spacer(Modifier.weight(1f))
                IconButton(onClick={ onNavigate("Hesabım") }) { Icon(Icons.Default.PersonOutline, contentDescription="Hesabım", tint=Ink) }
                IconButton(onClick={ onNavigate("Favoriler") }) { Icon(Icons.Default.FavoriteBorder, contentDescription="Favoriler", tint=Ink) }
                BadgedBox(badge={ if(cart>0) Badge { Text(cart.toString()) } }) {
                    IconButton(onClick={ onNavigate("Sepet") }) { Icon(Icons.Default.ShoppingCart, contentDescription="Sepet", tint=Ink) }
                }
            }
            OutlinedTextField(value=query,onValueChange={query=it},modifier=Modifier.fillMaxWidth().background(Color.White).padding(horizontal=14.dp, vertical=8.dp),placeholder={Text("Ürün, marka veya içerik üreticisi ara",fontSize=12.sp)},leadingIcon={Icon(Icons.Default.Search,null)},singleLine=true,shape=RoundedCornerShape(28.dp),colors=OutlinedTextFieldDefaults.colors(unfocusedBorderColor=Color(0xFFE8E8E8),focusedBorderColor=Orange,unfocusedContainerColor=Color(0xFFFAFAFA),focusedContainerColor=Color.White))
            LazyRow(Modifier.fillMaxWidth().background(Color.White).padding(start=12.dp,bottom=12.dp),horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                items(categories) { c -> Surface(shape=RoundedCornerShape(18.dp),color=Color(0xFFF4F4F4),modifier=Modifier.clickable { onNavigate(c) }) { Text(c,Modifier.padding(horizontal=13.dp,vertical=9.dp),fontSize=11.sp,fontWeight=FontWeight.SemiBold,color=Ink) } }
            }
            Spacer(Modifier.height(12.dp))
            Box(Modifier.fillMaxWidth().padding(horizontal=12.dp).height(205.dp).clip(RoundedCornerShape(14.dp)).background(Brush.linearGradient(listOf(Color(0xFFB94B17),Color(0xFFF59A52))))) {
                Column(Modifier.align(Alignment.CenterStart).padding(start=22.dp).width(230.dp)) {
                    Text("BULDABUL SEÇKİSİ",color=Color.White,fontSize=10.sp,fontWeight=FontWeight.Bold,letterSpacing=2.sp)
                    Spacer(Modifier.height(10.dp))
                    Text("Tarzını\ntamamla.",color=Color.White,fontSize=31.sp,lineHeight=34.sp,fontWeight=FontWeight.Black)
                    Text("Sevdiğin içerik üreticilerinin seçtiklerini keşfet.",color=Color.White.copy(alpha=.9f),fontSize=11.sp)
                    Spacer(Modifier.height(13.dp))
                    Surface(color=Color.White,shape=RoundedCornerShape(7.dp),modifier=Modifier.clickable { onNavigate("Keşfet") }) { Text("Şimdi keşfet  →",Modifier.padding(horizontal=13.dp,vertical=9.dp),color=Ink,fontSize=11.sp,fontWeight=FontWeight.Bold) }
                }
                AsyncImage(model="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=700",contentDescription=null,modifier=Modifier.align(Alignment.CenterEnd).fillMaxHeight().width(145.dp).clip(RoundedCornerShape(topEnd=14.dp,bottomEnd=14.dp)))
            }
            SectionHeading("Kategorileri Keşfet","Tümünü Gör")
            LazyRow(contentPadding=PaddingValues(horizontal=12.dp),horizontalArrangement=Arrangement.spacedBy(15.dp)) {
                items(categories.size) { i ->
                    Column(horizontalAlignment=Alignment.CenterHorizontally,modifier=Modifier.width(68.dp).clickable { onNavigate(categories[i]) }) {
                        AsyncImage(model=categoryImages[i],contentDescription=categories[i],modifier=Modifier.size(62.dp).clip(CircleShape))
                        Spacer(Modifier.height(6.dp)); Text(categories[i],fontSize=10.sp,fontWeight=FontWeight.SemiBold,color=Ink,maxLines=1)
                    }
                }
            }
            SectionHeading("İçerik Üreticilerinin Seçimleri","Hepsini Gör")
            LazyRow(contentPadding=PaddingValues(horizontal=12.dp),horizontalArrangement=Arrangement.spacedBy(12.dp)) {
                items(creators) { name ->
                    Column(horizontalAlignment=Alignment.CenterHorizontally,modifier=Modifier.width(68.dp)) {
                        Box(Modifier.size(62.dp).background(Brush.linearGradient(listOf(Orange,Color(0xFFE83276))),CircleShape).padding(3.dp).background(Color.White,CircleShape).padding(2.dp)) {
                            AsyncImage(model=creatorImages[creators.indexOf(name)],contentDescription=name,modifier=Modifier.fillMaxSize().clip(CircleShape))
                        }
                        Text(name,modifier=Modifier.padding(top=5.dp),fontSize=9.sp,fontWeight=FontWeight.SemiBold,maxLines=1,overflow=TextOverflow.Ellipsis)
                    }
                }
            }
            SectionHeading("Senin İçin Seçtiklerimiz","Tüm Ürünler")
            LazyRow(contentPadding=PaddingValues(horizontal=12.dp),horizontalArrangement=Arrangement.spacedBy(10.dp)) {
                items(products) { p ->
                    Column(Modifier.width(158.dp).clip(RoundedCornerShape(10.dp)).background(Color.White)) {
                        Box {
                            AsyncImage(model=p.image,contentDescription=p.title,modifier=Modifier.fillMaxWidth().height(170.dp))
                            if(p.tag.isNotEmpty()) Text(p.tag,Modifier.align(Alignment.TopStart).padding(7.dp).background(Orange,RoundedCornerShape(4.dp)).padding(horizontal=6.dp,vertical=4.dp),color=Color.White,fontSize=8.sp,fontWeight=FontWeight.Bold)
                            IconButton(onClick={}) { Icon(Icons.Default.FavoriteBorder,null,tint=Ink) }
                        }
                        Column(Modifier.padding(9.dp)) {
                            Text(p.brand,fontSize=10.sp,fontWeight=FontWeight.Bold,color=Ink)
                            Text(p.title,fontSize=11.sp,color=Color.DarkGray,maxLines=2,minLines=2,overflow=TextOverflow.Ellipsis)
                            Text(p.price,Modifier.padding(top=5.dp),fontSize=13.sp,fontWeight=FontWeight.ExtraBold,color=Orange)
                            Text("Ürünü İncele",Modifier.padding(top=7.dp).clickable { onNavigate("Ürün") },fontSize=10.sp,color=Orange,fontWeight=FontWeight.Bold)
                        }
                    }
                }
            }
            SectionHeading("Keşfet'te Öne Çıkanlar","Videoları Gör")
            LazyRow(contentPadding=PaddingValues(horizontal=12.dp),horizontalArrangement=Arrangement.spacedBy(10.dp)) {
                items(4) { i -> Box(Modifier.width(125.dp).height(190.dp).clip(RoundedCornerShape(10.dp))) {
                    AsyncImage(model=listOf("https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=300","https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=300","https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300","https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300")[i],contentDescription=null,modifier=Modifier.fillMaxSize())
                    Text("▶",Modifier.align(Alignment.BottomStart).padding(9.dp),color=Color.White)
                } }
            }
            Spacer(Modifier.height(26.dp))
        }
    }
}

@Composable private fun SectionHeading(title:String,more:String) {
    Row(Modifier.fillMaxWidth().padding(horizontal=14.dp).padding(top=22.dp,bottom=11.dp),verticalAlignment=Alignment.CenterVertically) {
        Text(title,Modifier.weight(1f),fontSize=16.sp,fontWeight=FontWeight.ExtraBold,color=Ink)
        Text(more,color=Orange,fontSize=10.sp,fontWeight=FontWeight.Bold,modifier=Modifier.clickable { })
    }
}
