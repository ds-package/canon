import SwiftUI

// 1. Push notifications: a setting that applies immediately -> CanonSwitch.
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    var savePreference: (Bool) async -> Void = { _ in /* stub: save to server */ }

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { newValue in
            Task { await savePreference(newValue) }
        }
    }
}

// 2. Quantity: nil means "no value", never 0.
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        Form {
            CanonNumberField("Quantity", value: $quantity,
                             minValue: 1, maxValue: 10, step: 1,
                             description: "Max 10 per order")
        }
    }
}

// 3. Agreement is a checkbox; error shown through validation.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showAgreementError = false

    var createAccount: () -> Void = { /* stub: create the account */ }

    var body: some View {
        Form {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreed,
                          required: true,
                          validation: showAgreementError && !agreed
                            ? .invalid(errorMessage: "You must agree to continue")
                            : .valid)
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

// 4. Icon-only toolbar action with pending state.
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    var deleteSelectedMessages: () async -> Void = { /* stub: network call */ }

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(Image(systemName: "trash"),
                                        accessibilityLabel: "Delete selected messages",
                                        pending: isDeleting,
                                        pendingLabel: "Deleting") {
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

// 5. Few options, side by side, stable ids.
enum ShippingMethod: String, Hashable {
    case standard
    case express
    case dawn
}

struct ShippingMethodScreen: View {
    @State private var method: ShippingMethod? = nil

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method", selection: $method, orientation: .horizontal) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
            }
        }
    }
}

// 6. Long list -> CanonSelect, ISO code as id.
struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private let countries: [(code: String, name: String)] = {
        let locale = Locale(identifier: "en_US")
        return Locale.Region.isoRegions
            .map(\.identifier)
            .filter { $0.count == 2 }
            .compactMap { code in
                locale.localizedString(forRegionCode: code).map { (code: code, name: $0) }
            }
            .sorted { $0.name < $1.name }
    }()

    var body: some View {
        Form {
            CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
                for country in countries {
                    CanonSelectItem(country.name, id: country.code)
                }
            }
        }
    }
}

// 7. Email field + multi-line message.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailInvalid = false

    var submit: (String, String) -> Void = { _, _ in /* stub: send */ }

    private var isEmailValid: Bool {
        let pattern = #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#
        return email.range(of: pattern, options: .regularExpression) != nil
    }

    var body: some View {
        Form {
            CanonTextField("Email address", text: $email, type: .email,
                           validation: emailInvalid
                            ? .invalid(errorMessage: "Enter a valid email address")
                            : .valid)
                .textContentType(.emailAddress)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Submit") {
                if isEmailValid {
                    emailInvalid = false
                    submit(email, message)
                } else {
                    emailInvalid = true
                }
            }
        }
    }
}

// 8. Modal dialog that ignores outside taps (default closeOnInteractOutside: false).
struct EditProfileScreen: View {
    @State private var isOpen = false
    @State private var name = ""

    var saveProfile: (String) -> Void = { _ in /* stub: save */ }

    var body: some View {
        VStack {
            CanonButton("Edit profile") { isOpen = true }
        }
        .canonDialog(open: $isOpen, closeOnInteractOutside: false) {
            CanonDialog(title: "Edit profile",
                        description: "Changes are visible to your followers") {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Close")
                CanonButton("Save") {
                    saveProfile(name)
                    isOpen = false
                }
            }
        }
    }
}
