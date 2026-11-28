import SwiftUI

// 1. Push notifications: applies immediately, so CanonSwitch (no save button).
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    var savePreference: (Bool) async -> Void = { _ in /* stub: PUT preference to server */ }

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: Binding(
                get: { pushEnabled },
                set: { newValue in
                    pushEnabled = newValue
                    Task { await savePreference(newValue) }
                }
            ))
        }
    }
}

// 2. Quantity: CanonNumberField; nil means "no value".
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        VStack(alignment: .leading) {
            CanonNumberField("Quantity", value: $quantity, minValue: 1, maxValue: 10, step: 1)
            Text("Max 10 per order")
        }
    }
}

// 3. Terms: CanonCheckbox with validation error; button does not create without consent.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showAgreementError = false

    var createAccount: () -> Void = { /* stub: create the account */ }

    var body: some View {
        Form {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreed,
                required: true,
                validation: showAgreementError && !agreed
                    ? .invalid(errorMessage: "You must agree to continue")
                    : .valid
            )
            CanonButton("Create account") {
                if agreed {
                    showAgreementError = false
                    createAccount()
                } else {
                    showAgreementError = true
                }
            }
        }
    }
}

// 4. Icon-only delete: CanonIconButton with pending (blocks taps while running).
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    var deleteSelectedMessages: () async -> Void = { /* stub: network request */ }

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(
                            Image(systemName: "trash"),
                            accessibilityLabel: "Delete selected messages",
                            variant: .destructive,
                            pending: isDeleting,
                            pendingLabel: "Deleting"
                        ) {
                            guard !isDeleting else { return }
                            isDeleting = true
                            Task {
                                await deleteSelectedMessages()
                                isDeleting = false
                            }
                        }
                    }
                }
        }
    }
}

// 5. Few options side by side: CanonRadioGroup, horizontal, stable ids.
enum ShippingMethod: String, Hashable {
    case standard
    case express
    case dawn
}

struct OrderModel {
    var shippingMethod: ShippingMethod?
}

struct ShippingMethodScreen: View {
    @State private var order = OrderModel()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method", selection: $order.shippingMethod, orientation: .horizontal) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
            }
        }
    }
}

// 6. Long list: CanonSelect with ISO code ids.
struct CountryPickerScreen: View {
    @State private var countryCode: String?

    private static let countries: [(code: String, name: String)] = {
        let locale = Locale.current
        return Locale.Region.isoRegions.map(\.identifier)
            .compactMap { code in locale.localizedString(forRegionCode: code).map { (code, $0) } }
            .sorted { $0.name < $1.name }
    }()

    var body: some View {
        Form {
            CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
                for country in Self.countries {
                    CanonSelectItem(country.name, id: country.code)
                }
            }
        }
    }
}

// 7. Support form.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailError = false

    var submit: (String, String) -> Void = { _, _ in /* stub: send the request */ }

    private var emailIsValid: Bool {
        let parts = email.split(separator: "@", omittingEmptySubsequences: false)
        return parts.count == 2 && !parts[0].isEmpty && parts[1].contains(".")
            && !parts[1].hasPrefix(".") && !parts[1].hasSuffix(".") && !email.contains(" ")
    }

    var body: some View {
        Form {
            CanonTextField(
                "Email", text: $email, type: .email, required: true,
                validation: emailError ? .invalid(errorMessage: "Enter a valid email address") : .valid
            )
            .textContentType(.emailAddress)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") {
                if emailIsValid {
                    emailError = false
                    submit(email, message)
                } else {
                    emailError = true
                }
            }
        }
    }
}

// 8. Modal that ignores outside taps: CanonDialog via .canonDialog.
struct EditProfileScreen: View {
    @State private var isOpen = false
    @State private var name = ""

    var saveProfile: (String) -> Void = { _ in /* stub: save the name */ }

    var body: some View {
        VStack {
            CanonButton("Edit profile") { isOpen = true }
        }
        .canonDialog(open: $isOpen, closeOnInteractOutside: false) {
            CanonDialog(
                title: "Edit profile",
                description: "Changes are visible to your followers",
                content: {
                    CanonTextField("Name", text: $name)
                },
                footer: {
                    CanonDialogClose("Close")
                    CanonButton("Save") {
                        saveProfile(name)
                        isOpen = false
                    }
                }
            )
        }
    }
}
