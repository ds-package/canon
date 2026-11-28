import SwiftUI

// 1. Notification settings: a switch applies immediately, so save on change.
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    func savePushPreference(_ enabled: Bool) async {
        // Stub: send the preference to the server.
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonSwitch("Push notifications", checked: $pushEnabled)
            }
            .onChange(of: pushEnabled) { newValue in
                Task { await savePushPreference(newValue) }
            }
        }
    }
}

// 2. Cart quantity: nil means "no value", never 0.
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        NavigationStack {
            Form {
                CanonNumberField("Quantity", value: $quantity,
                                 minValue: 1, maxValue: 10, step: 1,
                                 description: "Max 10 per order")
            }
        }
    }
}

// 3. Sign-up terms.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showError = false

    func createAccount() {
        // Stub: create the account.
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonCheckbox("I agree to the Terms of Service",
                              checked: $agreed,
                              required: true,
                              validation: showError && !agreed
                                  ? .invalid(errorMessage: "You must agree to continue")
                                  : .valid)
                CanonButton("Create account") {
                    if agreed {
                        showError = false
                        createAccount()
                    } else {
                        showError = true
                    }
                }
            }
        }
    }
}

// 4. Toolbar with icon-only delete button and pending state.
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    func deleteSelectedMessages() async {
        // Stub: network request that takes a few seconds.
    }

    var body: some View {
        NavigationStack {
            List { Text("Messages") }
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(Image(systemName: "trash"),
                                        accessibilityLabel: "Delete selected messages",
                                        pending: isDeleting) {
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

// 5. Shipping method: horizontal radio group, stable ids.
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
    @State private var selection: ShippingMethodID? = nil

    var body: some View {
        NavigationStack {
            Form {
                CanonRadioGroup("Shipping method",
                                selection: $selection,
                                orientation: .horizontal) {
                    CanonRadioOption("Standard", value: ShippingMethodID.standard)
                    CanonRadioOption("Express", value: ShippingMethodID.express)
                    CanonRadioOption("Dawn delivery", value: ShippingMethodID.dawn)
                }
            }
            .onChange(of: selection) { newValue in
                order.shippingMethod = newValue
            }
        }
    }
}

// 6. Country picker: select with ISO code ids.
struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private let countries: [(code: String, name: String)] = {
        let locale = Locale.current
        return Locale.Region.isoRegions.compactMap { region -> (String, String)? in
            let code = region.identifier
            guard code.count == 2, let name = locale.localizedString(forRegionCode: code) else { return nil }
            return (code, name)
        }
        .sorted { $0.1 < $1.1 }
    }()

    var body: some View {
        NavigationStack {
            Form {
                CanonSelect("Country", selection: $countryCode,
                            placeholder: "Select a country") {
                    for country in countries {
                        CanonSelectItem(country.name, id: country.code)
                    }
                }
            }
        }
    }
}

// 7. Contact form.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailInvalid = false

    func isValidEmail(_ value: String) -> Bool {
        let parts = value.split(separator: "@", omittingEmptySubsequences: false)
        guard parts.count == 2, !parts[0].isEmpty, parts[1].contains("."),
              !parts[1].hasPrefix("."), !parts[1].hasSuffix("."),
              !value.contains(" ") else { return false }
        return true
    }

    func submit() {
        // Stub: send the support request.
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonTextField("Email", text: $email, type: .email,
                               validation: emailInvalid
                                   ? .invalid(errorMessage: "Enter a valid email address")
                                   : .valid)
                    .textContentType(.emailAddress)
                CanonTextArea("Message", text: $message, rows: 6)
                CanonButton("Submit") {
                    if isValidEmail(email) {
                        emailInvalid = false
                        submit()
                    } else {
                        emailInvalid = true
                    }
                }
            }
        }
    }
}

// 8. Edit profile dialog; must not close on outside tap.
struct EditProfileScreen: View {
    @State private var isOpen = false
    @State private var name = ""

    func saveProfile() {
        // Stub: save the profile.
    }

    var body: some View {
        NavigationStack {
            CanonButton("Edit profile") { isOpen = true }
                .canonDialog(open: $isOpen, closeOnInteractOutside: false) {
                    CanonDialog(title: "Edit profile",
                                description: "Changes are visible to your followers") {
                        CanonTextField("Name", text: $name)
                    } footer: {
                        CanonDialogClose("Close")
                        CanonButton("Save") {
                            saveProfile()
                            isOpen = false
                        }
                    }
                }
        }
    }
}
