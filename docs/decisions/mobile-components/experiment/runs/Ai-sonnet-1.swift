import CanonUI
import SwiftUI

// 1
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    func savePreference(_ enabled: Bool) async {
        // stub: persist to server
    }

    var body: some View {
        let binding = Binding<Bool>(
            get: { pushEnabled },
            set: { newValue in
                pushEnabled = newValue
                Task { await savePreference(newValue) }
            }
        )
        Form {
            CanonSwitch("Push notifications", checked: binding)
        }
    }
}

// 2
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        VStack {
            CanonNumberField(
                "Quantity",
                value: $quantity,
                minValue: 1,
                maxValue: 10,
                step: 1,
                description: "Max 10 per order"
            )
        }
        .padding()
    }
}

// 3
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showError = false

    func createAccount() {
        // stub: create the account
    }

    var body: some View {
        Form {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreed,
                validation: showError && !agreed ? .invalid(errorMessage: "You must agree to continue") : .valid
            )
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

// 4
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    func deleteSelectedMessages() async {
        // stub: network call
    }

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(
                            Image(systemName: "trash"),
                            accessibilityLabel: "Delete selected messages",
                            pending: isDeleting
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

// 5
enum ShippingMethodID: String, Hashable {
    case standard
    case express
    case dawn
}

struct ShippingMethodScreen: View {
    @State private var method: ShippingMethodID? = nil

    var body: some View {
        VStack {
            CanonRadioGroup("Shipping method", selection: $method, orientation: .horizontal) {
                CanonRadioOption("Standard", value: ShippingMethodID.standard)
                CanonRadioOption("Express", value: ShippingMethodID.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethodID.dawn)
            }
        }
        .padding()
    }
}

// 6
struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private let countries: [(code: String, name: String)] = {
        let locale = Locale(identifier: "en_US")
        return Locale.Region.isoRegions.map(\.identifier)
            .compactMap { code in locale.localizedString(forRegionCode: code).map { (code: code, name: $0) } }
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

// 7
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailError = false

    func send() {
        // stub: submit
    }

    private func isValidEmail(_ s: String) -> Bool {
        s.range(of: #"^[^@\s]+@[^@\s]+\.[^@\s]+$"#, options: .regularExpression) != nil
    }

    var body: some View {
        Form {
            CanonTextField(
                "Email",
                text: $email,
                type: .email,
                validation: emailError ? .invalid(errorMessage: "Enter a valid email address") : .valid
            )
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Submit") {
                if isValidEmail(email) {
                    emailError = false
                    send()
                } else {
                    emailError = true
                }
            }
        }
    }
}

// 8
struct EditProfileScreen: View {
    @State private var open = false
    @State private var name = ""

    func saveProfile() async {
        // stub: save
    }

    var body: some View {
        VStack {
            CanonButton("Edit profile") { open = true }
        }
        .canonDialog(open: $open, closeOnInteractOutside: false) {
            CanonDialog(
                title: "Edit profile",
                description: "Changes are visible to your followers"
            ) {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Close")
                CanonButton("Save") {
                    Task {
                        await saveProfile()
                        open = false
                    }
                }
            }
        }
    }
}
