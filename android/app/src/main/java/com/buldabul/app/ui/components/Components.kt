package com.buldabul.app.ui.components

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Explore as ExploreFilled
import androidx.compose.material.icons.filled.Favorite as FavoriteFilled
import androidx.compose.material.icons.filled.Home as HomeFilled
import androidx.compose.material.icons.filled.Person as PersonFilled
import androidx.compose.material.icons.filled.ShoppingBag as ShoppingBagFilled
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Explore as ExploreOutlined
import androidx.compose.material.icons.outlined.FavoriteBorder as FavoriteOutlined
import androidx.compose.material.icons.outlined.Home as HomeOutlined
import androidx.compose.material.icons.outlined.PersonOutline as PersonOutlined
import androidx.compose.material.icons.outlined.ShoppingBag as ShoppingBagOutlined
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.composed
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import coil.request.ImageRequest
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.tooling.preview.Preview
import com.buldabul.app.MarketplaceProduct
import com.buldabul.app.ui.theme.*
import java.text.NumberFormat
import java.util.Locale

@Composable
fun AppButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    secondary: Boolean = false,
    leading: (@Composable () -> Unit)? = null
) {
    val haptic = LocalHapticFeedback.current
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(if (pressed) .98f else 1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessMedium), label = "buttonScale")
    val colors = MaterialTheme.buldabulColors
    Surface(
        modifier = modifier.height(52.dp).scale(scale).clickable(interactionSource = interaction, indication = null, enabled = enabled) {
            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            onClick()
        },
        shape = MaterialTheme.buldabulShapes.medium,
        color = when { !enabled -> colors.surfaceMuted; secondary -> colors.surfaceMuted; else -> colors.brand },
        contentColor = when { !enabled -> colors.inkTertiary; secondary -> colors.ink; else -> Color.White }
    ) {
        Row(Modifier.fillMaxSize().padding(horizontal = 18.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
            if (leading != null) { leading(); Spacer(Modifier.width(8.dp)) }
            Text(text, style = MaterialTheme.typography.titleMedium, maxLines = 1)
        }
    }
}

@Composable
fun SectionHeader(title: String, onAll: (() -> Unit)? = null, modifier: Modifier = Modifier) {
    Row(modifier.fillMaxWidth().heightIn(min = 44.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(title, modifier = Modifier.weight(1f), style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.buldabulColors.ink)
        if (onAll != null) Text("Tümü  ›", Modifier.clip(CircleShape).clickable(onClick = onAll).padding(horizontal = 10.dp, vertical = 10.dp), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.buldabulColors.inkSecondary)
    }
}

@Composable
fun StoreAvatar(name: String, imageUrl: String?, modifier: Modifier = Modifier, size: androidx.compose.ui.unit.Dp = 44.dp) {
    val colors = MaterialTheme.buldabulColors
    Box(modifier.size(size).clip(CircleShape).background(colors.brandSoft), contentAlignment = Alignment.Center) {
        if (!imageUrl.isNullOrBlank()) {
            AsyncImage(model = ImageRequest.Builder(LocalContext.current).data(imageUrl).crossfade(true).build(), contentDescription = name, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        } else {
            Text(name.trim().firstOrNull()?.uppercase() ?: "B", color = colors.brandInk, fontSize = (size.value * .38f).sp, fontWeight = FontWeight.SemiBold)
        }
    }
}

@Composable
fun SearchPill(value: String, onValueChange: (String) -> Unit, onSearch: () -> Unit, placeholder: String, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.fillMaxWidth().height(50.dp),
        color = MaterialTheme.buldabulColors.surfaceMuted,
        shape = MaterialTheme.buldabulShapes.pill
    ) {
        Row(Modifier.padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Default.Search, null, tint = MaterialTheme.buldabulColors.inkSecondary, modifier = Modifier.size(20.dp))
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                modifier = Modifier.weight(1f).padding(horizontal = 10.dp),
                singleLine = true,
                textStyle = MaterialTheme.typography.bodyMedium.copy(color = MaterialTheme.buldabulColors.ink),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                keyboardActions = KeyboardActions(onSearch = { onSearch() }),
                decorationBox = { inner ->
                    Box {
                        if (value.isEmpty()) Text(placeholder, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.buldabulColors.inkTertiary)
                        inner()
                    }
                }
            )
            IconButton(onClick = onSearch, modifier = Modifier.size(34.dp)) {
                Icon(Icons.Default.ArrowForward, null, tint = MaterialTheme.buldabulColors.brand)
            }
        }
    }
}


@Composable
fun AppInput(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    password: Boolean = false,
    minLines: Int = 1,
    singleLine: Boolean = true
) {
    var focused by remember { mutableStateOf(false) }
    val colors = MaterialTheme.buldabulColors
    Column(
        modifier.fillMaxWidth().height(if (minLines > 1) 108.dp else 58.dp)
            .clip(MaterialTheme.buldabulShapes.medium)
            .background(colors.surfaceMuted)
            .then(if (focused) Modifier.border(1.5.dp, colors.brand, MaterialTheme.buldabulShapes.medium) else Modifier)
            .padding(horizontal = 14.dp, vertical = 7.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text(label, color = if (focused) colors.brandInk else colors.inkTertiary, style = MaterialTheme.typography.labelSmall)
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth().padding(top = 3.dp).onFocusChanged { focused = it.isFocused },
            singleLine = singleLine,
            minLines = minLines,
            textStyle = MaterialTheme.typography.bodyLarge.copy(color = colors.ink),
            visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
            cursorBrush = Brush.verticalGradient(listOf(colors.brand, colors.brand))
        )
    }
}

@Composable
fun ProductCard(
    product: MarketplaceProduct,
    isFavorite: Boolean,
    onClick: () -> Unit,
    onFavorite: () -> Unit,
    onAdd: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = MaterialTheme.buldabulColors
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(if (pressed) .97f else 1f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessMedium), label = "productScale")
    val discount = product.oldPriceKurus?.takeIf { it > product.priceKurus }?.let {
        (((it - product.priceKurus) * 100) / it).coerceIn(1, 99)
    }
    Column(modifier.scale(scale)) {
        Box(
            Modifier.fillMaxWidth().aspectRatio(4f / 5f).clip(MaterialTheme.buldabulShapes.card)
                .background(colors.surfaceMuted).clickable(interactionSource = interaction, indication = null, onClick = onClick)
        ) {
            AsyncImage(
                model = ImageRequest.Builder(LocalContext.current).data(product.imageUrl).crossfade(200).build(),
                contentDescription = product.name,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Crop
            )
            if (discount != null) {
                Text("%$discount", Modifier.align(Alignment.TopStart).padding(8.dp).clip(CircleShape).background(colors.brandSoft).padding(horizontal = 9.dp, vertical = 5.dp), color = colors.brandInk, style = MaterialTheme.typography.labelSmall)
            }
            Box(Modifier.align(Alignment.TopEnd).padding(8.dp).size(32.dp).clip(CircleShape).background(Color.White.copy(alpha = .92f)).clickable(onClick = onFavorite), contentAlignment = Alignment.Center) {
                Icon(if (isFavorite) Icons.Filled.FavoriteFilled else Icons.Outlined.FavoriteOutlined, contentDescription = "Favorilere ekle", tint = if (isFavorite) colors.brand else colors.ink, modifier = Modifier.size(18.dp))
            }
            Box(Modifier.align(Alignment.BottomEnd).padding(8.dp).size(36.dp).clip(CircleShape).background(colors.brand).clickable(onClick = onAdd), contentAlignment = Alignment.Center) {
                Icon(Icons.Filled.Add, contentDescription = "Sepete ekle", tint = Color.White, modifier = Modifier.size(22.dp))
            }
        }
        Spacer(Modifier.height(9.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(product.brand.ifBlank { com.buldabul.app.util.displayStoreName(product.sellerName) }, color = colors.inkTertiary, style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (product.verified) {
                Spacer(Modifier.width(4.dp))
                Text("✓", color = colors.brand, style = MaterialTheme.typography.labelSmall)
            }
        }
        Text(product.name, Modifier.padding(top = 3.dp), color = colors.ink, style = MaterialTheme.typography.bodyMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
        Row(Modifier.padding(top = 5.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(money(product.priceKurus), color = if (discount != null) colors.brandInk else colors.ink, style = MaterialTheme.typography.titleMedium.copy(fontFeatureSettings = "tnum"), fontWeight = FontWeight.Bold)
            if (discount != null) {
                Text(money(product.oldPriceKurus ?: 0), Modifier.padding(start = 6.dp), color = colors.inkTertiary, style = MaterialTheme.typography.bodySmall, textDecoration = TextDecoration.LineThrough)
                Text("%$discount", Modifier.padding(start = 5.dp).clip(CircleShape).background(colors.successSoft).padding(horizontal = 6.dp, vertical = 3.dp), color = colors.success, style = MaterialTheme.typography.labelSmall)
            }
        }
    }
}

@Composable
fun BuldabulBottomBar(selected: String, cartCount: Int, isDiscover: Boolean, onSelect: (String) -> Unit) {
    val colors = MaterialTheme.buldabulColors
    val tabs = listOf(
        Triple("Ana Sayfa", Icons.Outlined.HomeOutlined, Icons.Filled.HomeFilled),
        Triple("Keşfet", Icons.Outlined.ExploreOutlined, Icons.Filled.ExploreFilled),
        Triple("Favoriler", Icons.Outlined.FavoriteOutlined, Icons.Filled.FavoriteFilled),
        Triple("Sepet", Icons.Outlined.ShoppingBagOutlined, Icons.Filled.ShoppingBagFilled),
        Triple("Hesabım", Icons.Outlined.PersonOutlined, Icons.Filled.PersonFilled)
    )
    val fg = if (isDiscover) Color.White else colors.inkTertiary
    Surface(color = if (isDiscover) Color(0xE6101014) else colors.surface, shadowElevation = 0.dp, tonalElevation = 0.dp) {
        Column {
            Box(Modifier.fillMaxWidth().height(1.dp).background(if (isDiscover) Color.White.copy(alpha = .12f) else colors.line))
            Row(Modifier.fillMaxWidth().height(MaterialTheme.buldabulSpacing.tabHeight).padding(horizontal = 5.dp), verticalAlignment = Alignment.CenterVertically) {
            tabs.forEach { (label, outline, filled) ->
                val active = selected == label
                Column(
                    Modifier.weight(1f).fillMaxHeight().clickable { onSelect(label) }.padding(top = 6.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Box(contentAlignment = Alignment.TopEnd) {
                        Icon(if (active) filled else outline, contentDescription = label, tint = if (active && !isDiscover) colors.brand else fg, modifier = Modifier.size(24.dp))
                        if (label == "Sepet" && cartCount > 0) {
                            Box(Modifier.offset(x = 8.dp, y = (-4).dp).size(15.dp).clip(CircleShape).background(colors.brand), contentAlignment = Alignment.Center) {
                                Text(cartCount.coerceAtMost(99).toString(), color = Color.White, fontSize = 9.sp, lineHeight = 10.sp)
                            }
                        }
                    }
                    Text(label, color = if (active && !isDiscover) colors.brand else fg, style = MaterialTheme.typography.labelSmall, fontSize = 11.sp, maxLines = 1)
                }
            }
        }
        }
    }
}


@Composable
fun ProductSkeletonRow() {
    LazyRow(
        contentPadding = PaddingValues(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        items(4) { index ->
            Column(Modifier.width(160.dp)) {
                Box(Modifier.fillMaxWidth().aspectRatio(4f / 5f).clip(MaterialTheme.buldabulShapes.card).shimmer())
                Spacer(Modifier.height(9.dp))
                Box(Modifier.fillMaxWidth(.55f).height(10.dp).clip(CircleShape).shimmer())
                Spacer(Modifier.height(7.dp))
                Box(Modifier.fillMaxWidth().height(13.dp).clip(CircleShape).shimmer())
                Spacer(Modifier.height(7.dp))
                Box(Modifier.fillMaxWidth(.45f).height(15.dp).clip(CircleShape).shimmer())
            }
        }
    }
}

fun Modifier.shimmer(): Modifier = composed {
    val colors = MaterialTheme.buldabulColors
    val transition = rememberInfiniteTransition(label = "skeletonShimmer")
    val offset by transition.animateFloat(
        initialValue = -420f,
        targetValue = 900f,
        animationSpec = infiniteRepeatable(tween(1150, easing = LinearEasing)),
        label = "skeletonOffset"
    )
    background(
        Brush.linearGradient(
            colors = listOf(colors.surfaceMuted, colors.surface, colors.surfaceMuted),
            start = Offset(offset, 0f),
            end = Offset(offset + 220f, 220f)
        )
    )
}


@Composable
fun AppStepper(value: Int, onMinus: () -> Unit, onPlus: () -> Unit, canIncrement: Boolean = true) {
    Surface(shape = CircleShape, color = MaterialTheme.buldabulColors.surfaceMuted) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.height(36.dp).padding(horizontal = 4.dp)) {
            Box(Modifier.size(28.dp).clip(CircleShape).clickable(onClick = onMinus), contentAlignment = Alignment.Center) {
                Icon(Icons.Default.Remove, null, tint = MaterialTheme.buldabulColors.ink, modifier = Modifier.size(16.dp))
            }
            Text(value.toString(), Modifier.widthIn(min = 24.dp), color = MaterialTheme.buldabulColors.ink, style = MaterialTheme.typography.labelLarge, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
            Box(Modifier.size(28.dp).clip(CircleShape).background(if (canIncrement) MaterialTheme.buldabulColors.brand else MaterialTheme.buldabulColors.line).clickable(enabled = canIncrement, onClick = onPlus), contentAlignment = Alignment.Center) {
                Icon(Icons.Default.Add, null, tint = Color.White, modifier = Modifier.size(16.dp))
            }
        }
    }
}


@Composable
fun AppToggle(checked: Boolean, onChange: (Boolean) -> Unit, modifier: Modifier = Modifier) {
    val colors = MaterialTheme.buldabulColors
    Box(
        modifier.width(46.dp).height(28.dp).clip(CircleShape)
            .background(if (checked) colors.brand else colors.line)
            .clickable { onChange(!checked) }
            .padding(3.dp),
        contentAlignment = if (checked) Alignment.CenterEnd else Alignment.CenterStart
    ) {
        Box(Modifier.size(22.dp).clip(CircleShape).background(Color.White))
    }
}

@Composable
fun EmptyState(title: String, description: String, buttonLabel: String? = null, onClick: (() -> Unit)? = null) {
    Column(Modifier.fillMaxWidth().padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(Modifier.size(72.dp).clip(CircleShape).background(MaterialTheme.buldabulColors.brandSoft), contentAlignment = Alignment.Center) {
            Icon(Icons.Filled.ShoppingBagFilled, null, tint = MaterialTheme.buldabulColors.brand, modifier = Modifier.size(30.dp))
        }
        Text(title, color = MaterialTheme.buldabulColors.ink, style = MaterialTheme.typography.titleLarge)
        Text(description, color = MaterialTheme.buldabulColors.inkSecondary, style = MaterialTheme.typography.bodyMedium, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        if (buttonLabel != null && onClick != null) AppButton(buttonLabel, onClick, modifier = Modifier.fillMaxWidth())
    }
}

@Preview(showBackground = true, widthDp = 360)
@Composable
private fun BuldabulComponentsPreview() {
    com.buldabul.app.ui.theme.BuldabulTheme {
        Column(Modifier.fillMaxWidth().background(MaterialTheme.buldabulColors.surface).padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            SectionHeader("Günün Fırsatları", onAll = {})
            AppButton("Sepete Ekle", onClick = {}, modifier = Modifier.fillMaxWidth())
            ProductCard(
                product = MarketplaceProduct(
                    id = "preview-product",
                    name = "Minimal günlük omuz çantası",
                    brand = "Buldabul Studio",
                    priceKurus = 129900,
                    oldPriceKurus = 179900,
                    imageUrl = "",
                    imageUrls = emptyList(),
                    sellerName = "Buldabul Studio",
                    sellerHandle = "",
                    sellerAvatar = null,
                    verified = true,
                    description = "",
                    categoryNames = emptyList(),
                    stock = 4,
                    sizes = emptyList(),
                    colors = emptyList()
                ),
                isFavorite = false,
                onClick = {},
                onFavorite = {},
                onAdd = {},
                modifier = Modifier.width(160.dp)
            )
        }
    }
}

private fun money(kurus: Int): String = NumberFormat.getCurrencyInstance(Locale("tr", "TR")).format(kurus / 100.0)
