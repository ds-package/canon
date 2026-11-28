import SwiftUI

// 1. Push notifications: applies immediately, so CanonSwitch (no save button).
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    func savePushPreference(_ enabled: Bool) async {
        // Stub: send the preference to the server.
    }

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { newValue in
            Task { await savePushPreference(newValue) }
        }
    }
}

// 2. Quantity: CanonNumberField keeps "no value" as nil, distinct from a number.
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        Form {
            CanonNumberField(
                "Quantity",
                value: $quantity,
                minValue: 1,
                maxValue: 10,
                step: 1,
                description: "Max 10 per order"
            )
        }
    }
}

// 3. Terms agreement: consent uses CanonCheckbox, which can show an error.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showAgreementError = false

    func createAccount() {
        // Stub: create the account.
    }

    var body: some View {
        Form {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreed,
                required: true,
                validation: (showAgreementError && !agreed)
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

// 4. Icon-only toolbar action with pending state.
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    func deleteSelectedMessages() async {
        // Stub: network request that takes a few seconds.
    }

    var body: some View {
        NavigationStack {
            List {
                Text("Messages")
            }
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    CanonIconButton(
                        Image(systemName: "trash"),
                        accessibilityLabel: "Delete selected messages",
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

// 5. Few options compared side by side: CanonRadioGroup, horizontal, stable ids.
enum ShippingMethod: String, Hashable {
    case standard
    case express
    case dawn
}

struct OrderModel {
    var shippingMethodID: String?
}

struct ShippingMethodScreen: View {
    @State private var selection: ShippingMethod? = nil
    @State private var order = OrderModel()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method", selection: $selection, orientation: .horizontal) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
            }
        }
        .onChange(of: selection) { newValue in
            order.shippingMethodID = newValue?.rawValue
        }
    }
}

// 6. Long fixed list: CanonSelect, item id is the ISO code.
struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private var countries: [(code: String, name: String)] {
        Locale.isoRegionCodes
            .compactMap { code in
                Locale.current.localizedString(forRegionCode: code).map { (code: code, name: $0) }
            }
            .sorted { $0.name < $1.name }
    }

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

// 7. Support form.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var showEmailError = false

    private var emailIsValid: Bool {
        let pattern = #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#
        return email.range(of: pattern, options: .regularExpression) != nil
    }

    func submit() {
        // Stub: send the support request.
    }

    var body: some View {
        Form {
            CanonTextField(
                "Email",
                text: $email,
                type: .email,
                validation: (showEmailError && !emailIsValid)
                    ? .invalid(errorMessage: "Enter a valid email address")
                    : .valid
            )
            .textContentType(.emailAddress)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Submit") {
                if emailIsValid {
                    showEmailError = false
                    submit()
                } else {
                    showEmailError = true
                }
            }
        }
    }
}

// 8. Modal dialog that ignores outside taps.
struct EditProfileScreen: View {
    @State private var isOpen = false
    @State private var name = ""

    func saveProfile() {
        // Stub: save the profile.
    }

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
                        saveProfile()
                        isOpen = false
                    }
                }
            )
        }
    }
}
