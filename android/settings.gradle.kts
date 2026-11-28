// Canon Android 빌드다. pnpm workspace와 섞지 않으려고 packages/ 밖에 둔다(docs/decisions/mobile-tokens.md 결정 16).
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "canon-android"

// Package.swift의 CanonTokens, CanonUI target과 1:1이다.
include(":canon-tokens")
include(":canon-ui")
