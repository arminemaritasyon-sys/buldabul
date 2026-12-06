package com.buldabul.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView

private const val SITE_URL = "https://buldabul-production.up.railway.app/"

class MainActivity : ComponentActivity() {
    private var webView: WebView? = null
    private var uploadCallback: ValueCallback<Array<Uri>>? = null

    private val filePicker = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val data = result.data
        val selected = if (result.resultCode == RESULT_OK && data != null) {
            WebChromeClient.FileChooserParams.parseResult(result.resultCode, data)
        } else null
        uploadCallback?.onReceiveValue(selected)
        uploadCallback = null
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val view = webView
                if (view?.canGoBack() == true) view.goBack() else finish()
            }
        })

        setContent {
            WebsiteApp(
                onWebViewCreated = { view ->
                    webView = view
                    if (view.url.isNullOrBlank()) view.loadUrl(SITE_URL)
                },
                onChooseFile = { callback, params ->
                    uploadCallback?.onReceiveValue(null)
                    uploadCallback = callback
                    try {
                        val intent = params.createIntent().apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                        }
                        filePicker.launch(intent)
                    } catch (_: Exception) {
                        uploadCallback?.onReceiveValue(null)
                        uploadCallback = null
                    }
                }
            )
        }
    }

    override fun onDestroy() {
        uploadCallback?.onReceiveValue(null)
        webView?.apply {
            stopLoading()
            webChromeClient = WebChromeClient()
            webViewClient = WebViewClient()
            destroy()
        }
        webView = null
        super.onDestroy()
    }
}

@Composable
private fun WebsiteApp(
    onWebViewCreated: (WebView) -> Unit,
    onChooseFile: (ValueCallback<Array<Uri>>, WebChromeClient.FileChooserParams) -> Unit
) {
    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { context ->
            WebView(context).apply {
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.databaseEnabled = true
                settings.loadsImagesAutomatically = true
                settings.javaScriptCanOpenWindowsAutomatically = true
                settings.setSupportMultipleWindows(false)
                settings.allowFileAccess = false
                settings.allowContentAccess = true
                settings.mediaPlaybackRequiresUserGesture = true

                CookieManager.getInstance().setAcceptCookie(true)
                CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

                webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        view: WebView,
                        request: WebResourceRequest
                    ): Boolean {
                        val uri = request.url
                        val scheme = uri.scheme ?: return true
                        if (scheme == "http" || scheme == "https") {
                            val host = uri.host.orEmpty()
                            if (host == "buldabul-production.up.railway.app" ||
                                host.endsWith(".railway.app")) return false
                        }
                        return try {
                            context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                            true
                        } catch (_: Exception) {
                            true
                        }
                    }
                }

                webChromeClient = object : WebChromeClient() {
                    override fun onShowFileChooser(
                        webView: WebView,
                        filePathCallback: ValueCallback<Array<Uri>>,
                        fileChooserParams: FileChooserParams
                    ): Boolean {
                        onChooseFile(filePathCallback, fileChooserParams)
                        return true
                    }
                }

                onWebViewCreated(this)
            }
        },
        update = { onWebViewCreated(it) }
    )
}
