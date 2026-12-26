plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    // Maven groupId를 정하면 Kotlin package와 함께 앞에 붙인다(docs/decisions/mobile-tokens.md 결정 16).
    namespace = "canon.ui"
    compileSdk = 36

    defaultConfig {
        minSdk = 26
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    jvmToolchain(17)
}

dependencies {
    // 컴포넌트는 토큰을 CanonTheme 진입점으로만 읽는다(docs/decisions/mobile-components.md).
    api(project(":canon-tokens"))
    implementation(platform("androidx.compose:compose-bom:2025.08.00"))
    implementation("androidx.compose.foundation:foundation")

    // 색·치수 해석과 debug check를 Android 실행 없이 값으로 검사한다.
    testImplementation("junit:junit:4.13.2")

    // 렌더링, semantics, 터치 영역은 에뮬레이터나 기기에서 검사한다(connectedDebugAndroidTest).
    androidTestImplementation(platform("androidx.compose:compose-bom:2025.08.00"))
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    androidTestImplementation("androidx.test:runner:1.6.2")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
