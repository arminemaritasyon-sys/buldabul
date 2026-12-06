package com.buldabul.app

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage

data class CartLine(val id:Int,val brand:String,val name:String,val image:String,val price:Int,val old:Int,val stock:Int,val qty:Int)
val cartSeed=listOf(
 CartLine(101,"ELIF STUDIO","Oversize pamuklu basic tişört","https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500",449,599,5,2),
 CartLine(108,"ELIF STUDIO","Keten görünümlü günlük gömlek","https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500",699,899,8,1),
 CartLine(104,"DENİZ HOME","Minimal dekoratif vazo","https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500",599,799,3,1),
 CartLine(106,"SOUNDUP","Kablosuz bluetooth kulaklık","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",799,1099,12,1)
)
private data class CartTotals(val subtotal:Int,val productDiscount:Int,val couponDiscount:Int,val shipping:Int,val total:Int,val count:Int)
private fun calculateCart(items:List<CartLine>,qty:List<Int>,selected:List<Boolean>,coupon:String?):CartTotals {
 val eligible=items.indices.filter{selected[it]&&items[it].stock>0}
 val subtotal=eligible.sumOf{items[it].price*100*qty[it]}
 val oldTotal=eligible.sumOf{items[it].old*100*qty[it]}
 val productDiscount=maxOf(0,oldTotal-subtotal)
 var couponDiscount=when(coupon){"BULDABUL10"->minOf(subtotal*10/100,15000);"HOSGELDIN"->if(subtotal>=30000)5000 else 0;else->0}
 couponDiscount=minOf(couponDiscount,subtotal)
 val shipping=if(subtotal>=50000)0 else 4990
 return CartTotals(subtotal,productDiscount,couponDiscount,shipping,maxOf(0,subtotal-couponDiscount+shipping),eligible.sumOf{qty[it]})
}
private fun moneyKurus(k:Int):String="₺"+String.format(java.util.Locale("tr","TR"),"%,.2f",k/100.0)

object NativeCartStore { val items = androidx.compose.runtime.mutableStateListOf<CartLine>().apply { addAll(cartSeed) } }

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CartScreen(onBack:()->Unit) {
 val items=NativeCartStore.items
 var qty by remember { mutableStateOf(items.map{it.qty}) }
 var selected by remember { mutableStateOf(items.map{true}) }
 LaunchedEffect(items.size) { qty=items.map{it.qty}; selected=items.map{true} }
 var coupon by remember { mutableStateOf<String?>(null) }
 var couponOpen by remember { mutableStateOf(false) }
 var summaryOpen by remember { mutableStateOf(false) }
 val totals=calculateCart(items,qty,selected,coupon)
 Scaffold(containerColor=Color(0xFFF5F5F5),topBar={
  TopAppBar(title={Text("Sepetim",fontWeight=FontWeight.Bold)},navigationIcon={IconButton(onClick=onBack){Icon(Icons.Default.ArrowBack,null)}},colors=TopAppBarDefaults.topAppBarColors(containerColor=Color.White))
 },bottomBar={
  Surface(color=Color.White,shadowElevation=12.dp) { Row(Modifier.fillMaxWidth().padding(16.dp),verticalAlignment=Alignment.CenterVertically) {
   Column(Modifier.weight(1f)){Text("Toplam (${totals.count} ürün)",style=MaterialTheme.typography.labelMedium,color=Color.Gray);Text(moneyKurus(totals.total),fontWeight=FontWeight.Bold,color=Color(0xFFF27A1A),style=MaterialTheme.typography.titleLarge)}
   Button(onClick={summaryOpen=true},colors=ButtonDefaults.buttonColors(containerColor=Color(0xFFF27A1A))){Text("Sipariş Özeti")}
  }}
 }) { pad ->
  LazyColumn(Modifier.fillMaxSize().padding(pad),contentPadding=PaddingValues(14.dp),verticalArrangement=Arrangement.spacedBy(11.dp)) {
   item { Surface(shape=RoundedCornerShape(12.dp),color=Color.White,modifier=Modifier.fillMaxWidth().clickable{couponOpen=true}) { Row(Modifier.padding(16.dp),verticalAlignment=Alignment.CenterVertically){Text("Kupon kodu",Modifier.weight(1f),fontWeight=FontWeight.SemiBold);Text(coupon?:"Kupon seç",color=Color(0xFFF27A1A))} } }
   itemsIndexed(items,key={_,item->item.id}) { index,item ->
    Surface(shape=RoundedCornerShape(14.dp),color=Color.White) { Row(Modifier.fillMaxWidth().padding(10.dp),verticalAlignment=Alignment.CenterVertically) {
     Checkbox(selected[index],{v->selected=selected.toMutableList().also{it[index]=v}},colors=CheckboxDefaults.colors(checkedColor=Color(0xFFF27A1A)))
     AsyncImage(model=item.image,contentDescription=item.name,modifier=Modifier.size(88.dp))
     Column(Modifier.weight(1f).padding(start=9.dp)) {
      Text(item.brand,style=MaterialTheme.typography.labelSmall,fontWeight=FontWeight.Bold)
      Text(item.name,maxLines=2,style=MaterialTheme.typography.bodyMedium)
      Text(moneyKurus(item.price*100),color=Color(0xFFF27A1A),fontWeight=FontWeight.Bold)
      Row(verticalAlignment=Alignment.CenterVertically) {
       IconButton(onClick={qty=qty.toMutableList().also{it[index]=(it[index]-1).coerceAtLeast(1)}},modifier=Modifier.size(32.dp)){Icon(Icons.Default.Remove,null)}
       Text(qty[index].toString(),fontWeight=FontWeight.Bold)
       IconButton(onClick={qty=qty.toMutableList().also{it[index]=(it[index]+1).coerceAtMost(item.stock)}},modifier=Modifier.size(32.dp),enabled=qty[index]<item.stock){Icon(Icons.Default.Add,null)}
       Spacer(Modifier.weight(1f))
       IconButton(onClick={items.removeAt(index);qty=qty.filterIndexed{ix,_->ix!=index};selected=selected.filterIndexed{ix,_->ix!=index}}){Icon(Icons.Default.DeleteOutline,null,tint=Color.Gray)}
      }
     }
    }}
   }
   item { Surface(shape=RoundedCornerShape(14.dp),color=Color.White) { Column(Modifier.fillMaxWidth().padding(15.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
    Text("Sipariş Özeti",fontWeight=FontWeight.Bold)
    Text("Ürün ara toplamı: ${moneyKurus(totals.subtotal)}")
    Text("Ürün indirimi: -${moneyKurus(totals.productDiscount)}")
    Text("Kupon indirimi: -${moneyKurus(totals.couponDiscount)}")
    Text("Kargo: ${if(totals.shipping==0) "Ücretsiz" else moneyKurus(totals.shipping)}")
    Text("Ücretsiz kargo sınırı: 500 TL",style=MaterialTheme.typography.bodySmall,color=Color.Gray)
   }}}
  }
 }
 if(couponOpen) ModalBottomSheet(onDismissRequest={couponOpen=false},containerColor=Color.White) { Column(Modifier.fillMaxWidth().padding(20.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
  Text("Kupon seç",style=MaterialTheme.typography.titleLarge,fontWeight=FontWeight.Bold)
  listOf("BULDABUL10","HOSGELDIN").forEach{code->OutlinedButton(onClick={coupon=code;couponOpen=false},modifier=Modifier.fillMaxWidth()){Text(code)}}
  TextButton(onClick={coupon=null;couponOpen=false}){Text("Kuponu kaldır")}
 }}
 if(summaryOpen) ModalBottomSheet(onDismissRequest={summaryOpen=false},containerColor=Color.White) { Column(Modifier.fillMaxWidth().padding(20.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
  Text("Ödenecek tutar",style=MaterialTheme.typography.titleLarge,fontWeight=FontWeight.Bold)
  Text(moneyKurus(totals.total),style=MaterialTheme.typography.headlineMedium,color=Color(0xFFF27A1A),fontWeight=FontWeight.Bold)
  Text("Ödeme entegrasyonu bu fazda bağlı değil.",color=Color.Gray)
  Button(onClick={summaryOpen=false},modifier=Modifier.fillMaxWidth()){Text("Kapat")}
 }}
}
