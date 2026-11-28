import SwiftUI

// 1. Immediate-apply setting: CanonSwitch, saved on every change.
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    var body: some View {
        NavigationStack {
            Form {
                CanonSwitch("Push notifications", checked: $pushEnabled)
            }
            .onChange(of: pushEnabled) { newValue in
                Task { await savePreference(newValue) }
            }
        }
    }

    private func savePreference(_ enabled: Bool) async {
        // Stub: send the preference to the server.
    }
}

// 2. Bounded number input; nil means "no value".
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        Form {
            CanonNumberField("Quantity", value: $quantity, minValue: 1, maxValue: 10, step: 1,
                             description: "Max 10 per order")
        }
    }
}

// 3. Consent checkbox with error on submit.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showAgreementError = false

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
        .onChange(of: agreed) { newValue in
            if newValue { showAgreementError = false }
        }
    }

    private func createAccount() {
        // Stub: create the account.
    }
}

// 4. Icon-only destructive action with pending state.
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(Image(systemName: "trash"),
                                        accessibilityLabel: "Delete selected messages",
                                        pending: isDeleting,
                                        pendingLabel: "Deleting") {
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

    private func deleteSelectedMessages() async {
        // Stub: network call that takes a few seconds.
    }
}

// 5. One of a few options side by side; stable identifier stored.
enum ShippingMethodID: String, Hashable {
    case standard
    case express
    case dawn
}

struct ShippingOrder {
    var shippingMethod: ShippingMethodID?
}

struct ShippingMethodScreen: View {
    @State private var order = ShippingOrder()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: $order.shippingMethod,
                            orientation: .horizontal) {
                CanonRadioOption("Standard", value: ShippingMethodID.standard)
                CanonRadioOption("Express", value: ShippingMethodID.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethodID.dawn)
            }
        }
    }
}

// 6. Long fixed list: CanonSelect keyed by ISO code.
struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private let countries: [(code: String, name: String)] = {
        let locale = Locale(identifier: "en_US")
        return Locale.isoRegionCodes
            .map { ($0, locale.localizedString(forRegionCode: $0) ?? $0) }
            .sorted { $0.1 < $1.1 }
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

// 7. Email field and six-row text area.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var submitted = false

    private var emailIsValid: Bool {
        let pattern = #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#
        return email.range(of: pattern, options: .regularExpression) != nil
    }

    var body: some View {
        Form {
            CanonTextField("Email address", text: $email, type: .email,
                           validation: submitted && !emailIsValid
                               ? .invalid(errorMessage: "Enter a valid email address")
                               : .valid)
                .textContentType(.emailAddress)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") {
                submitted = true
                if emailIsValid { send() }
            }
        }
    }

    private func send() {
        // Stub: send the support request.
    }
}

// 8. Modal overlay that ignores outside taps.
struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""

    var body: some View {
        VStack {
            CanonButton("Edit profile") { isEditing = true }
        }
        .canonDialog(open: $isEditing, closeOnInteractOutside: false) {
            CanonDialog(title: "Edit profile",
                        description: "Changes are visible to your followers") {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Close")
                CanonButton("Save") {
                    saveProfile()
                    isEditing = false
                }
            }
        }
    }

    private func saveProfile() {
        // Stub: save the profile name.
    }
}
