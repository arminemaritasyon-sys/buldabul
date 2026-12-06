package com.buldabul.app

import android.Manifest
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val BrandGreen = Color(0xFFB7E33B)
private val Ink = Color(0xFF111311)
private val Canvas = Color(0xFFF8FAF6)

class MainActivity : ComponentActivity() {
    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { BuldabulApp() }
        requestRelevantPermissions()
    }

    private fun requestRelevantPermissions() {
        val permissions = buildList {
            if (Build.VERSION.SDK_INT >= 33) add(Manifest.permission.POST_NOTIFICATIONS)
        }.toTypedArray()
        if (permissions.isNotEmpty()) permissionLauncher.launch(permissions)
    }
}

@Composable
private fun BuldabulApp() {
    var selected by remember { mutableStateOf("Ana Sayfa") }
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Ink,
            secondary = BrandGreen,
            background = Canvas,
            surface = Color.White
        )
    ) {
        Scaffold(
            containerColor = Canvas,
            bottomBar = {
                NavigationBar(containerColor = Color.White, tonalElevation = 0.dp) {
                    val items = listOf(
                        Triple("Ana Sayfa", Icons.Default.Home, "Ana Sayfa"),
                        Triple("Keşfet", Icons.Default.Explore, "Keşfet"),
                        Triple("Favoriler", Icons.Default.FavoriteBorder, "Favoriler"),
                        Triple("Sepet", Icons.Default.ShoppingBag, "Sepet"),
                        Triple("Hesabım", Icons.Default.PersonOutline, "Hesabım")
                    )
                    items.forEach { (label, icon, route) ->
                        NavigationBarItem(
                            selected = selected == route,
                            onClick = { selected = route },
                            icon = { Icon(icon, contentDescription = label) },
                            label = { Text(label, fontSize = 10.sp) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = Ink,
                                selectedTextColor = Ink,
                                indicatorColor = BrandGreen.copy(alpha = .35f),
                                unselectedIconColor = Color(0xFF777D74),
                                unselectedTextColor = Color(0xFF777D74)
                            )
                        )
                    }
                }
            }
        ) { padding ->
            Column(
                Modifier.fillMaxSize().padding(padding).padding(horizontal = 20.dp)
            ) {
                Row(
                    Modifier.fillMaxWidth().padding(top = 18.dp, bottom = 22.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("buldabul", fontSize = 27.sp, fontWeight = FontWeight.Black, color = Ink)
                    IconButton(onClick = { selected = "Hesabım" }) {
                        Icon(Icons.Default.PersonOutline, contentDescription = "Hesabım", tint = Ink)
                    }
                }
                when (selected) {
                    "Ana Sayfa" -> NativeLanding("Alışverişin yeni hali.", "Favori ürünlerini ve mağazalarını tek yerde keşfet.")
                    "Keşfet" -> NativeLanding("Keşfet", "Satıcı videoları ve yeni ürünler burada görüntülenecek.")
                    "Favoriler" -> NativeLanding("Favorilerin", "Kaydettiğin ürün ve mağazalar burada listelenecek.")
                    "Sepet" -> NativeLanding("Sepetin", "Sepetindeki ürünleri burada göreceksin.")
                    else -> NativeLanding("Hesabım", "Giriş yaptığında hesap ve sipariş bilgilerin burada olacak.")
                }
            }
        }
    }
}

@Composable
private fun NativeLanding(title: String, subtitle: String) {
    Column(
        Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(24.dp)).padding(22.dp)
    ) {
        Box(
            Modifier.size(44.dp).background(BrandGreen, RoundedCornerShape(14.dp)),
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Default.Storefront, contentDescription = null, tint = Ink)
        }
        Spacer(Modifier.height(18.dp))
        Text(title, fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Ink)
        Spacer(Modifier.height(8.dp))
        Text(subtitle, fontSize = 14.sp, lineHeight = 21.sp, color = Color(0xFF646B61))
    }
}
