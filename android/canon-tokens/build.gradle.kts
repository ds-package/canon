plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    // Maven groupId를 정하면 Kotlin package와 함께 앞에 붙인다(docs/decisions/mobile-tokens.md 결정 16).
    namespace = "canon.tokens"
    compileSdk = 36

    defaultConfig {
        minSdk = 26
    }

    sourceSets {
        // build-mobile.js가 만드는 생성 Kotlin이다. 손으로 작성하는 코드는 src/main/kotlin/에 둔다.
        getByName("main").kotlin.srcDir("src/generated/kotlin")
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
    // Modifier.dropShadow가 필요한 Compose UI 1.9 이상이다(docs/decisions/mobile-tokens.md 결정 13).
    api(platform("androidx.compose:compose-bom:2025.08.00"))
    api("androidx.compose.runtime:runtime")
    api("androidx.compose.ui:ui")
    api("androidx.compose.ui:ui-graphics")
    api("androidx.compose.ui:ui-text")
    api("androidx.compose.ui:ui-unit")
    // CanonTheme의 darkTheme 기본값 isSystemInDarkTheme()이다.
    implementation("androidx.compose.foundation:foundation")

    // 테마 축 선택, 다크 선택, debug check, 폰트 매핑을 Android 실행 없이 값으로 검사한다.
    testImplementation("junit:junit:4.13.2")
}
