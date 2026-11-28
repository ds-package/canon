import SwiftUI

// 1
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    func savePushPreference(_ enabled: Bool) async {}

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { newValue in
            Task { await savePushPreference(newValue) }
        }
    }
}

// 2
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        VStack(alignment: .leading) {
            CanonNumberField("Quantity", value: $quantity, minValue: 1, maxValue: 10, step: 1,
                             description: "Max 10 per order")
        }
    }
}

// 3
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showError = false

    func createAccount() {}

    var body: some View {
        Form {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreed,
                          required: true,
                          validation: showError ? .invalid(errorMessage: "You must agree to continue") : .valid)
            CanonButton("Create account") {
                if agreed {
                    showError = false
                    createAccount()
                } else {
                    showError = true
                }
            }
        }
        .onChange(of: agreed) { newValue in
            if newValue { showError = false }
        }
    }
}

// 4
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    func deleteSelectedMessages() async {}

    var body: some View {
        NavigationStack {
            Text("Messages")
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

// 5
struct ShippingOrder {
    var shippingMethodID: String?
}

struct ShippingMethodScreen: View {
    @State private var order = ShippingOrder(shippingMethodID: nil)

    var body: some View {
        CanonRadioGroup("Shipping method",
                        selection: $order.shippingMethodID,
                        orientation: .horizontal) {
            CanonRadioOption("Standard", value: "standard")
            CanonRadioOption("Express", value: "express")
            CanonRadioOption("Dawn delivery", value: "dawn")
        }
    }
}

// 6
struct CountryPickerScreen: View {
    @State private var countryCode: String?

    private static let countries: [(code: String, name: String)] = {
        let locale = Locale(identifier: "en_US")
        return Locale.Region.isoRegions.map(\.identifier)
            .compactMap { code in locale.localizedString(forRegionCode: code).map { (code, $0) } }
            .sorted { $0.name < $1.name }
    }()

    var body: some View {
        CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
            for country in Self.countries {
                CanonSelectItem(country.name, id: country.code)
            }
        }
    }
}

// 7
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailInvalid = false

    func submit(email: String, message: String) {}

    private var isValidEmail: Bool {
        let parts = email.split(separator: "@", omittingEmptySubsequences: false)
        guard parts.count == 2, !parts[0].isEmpty else { return false }
        let domain = parts[1].split(separator: ".", omittingEmptySubsequences: false)
        return domain.count >= 2 && domain.allSatisfy { !$0.isEmpty } && !email.contains(" ")
    }

    var body: some View {
        Form {
            CanonTextField("Email", text: $email, type: .email,
                           validation: emailInvalid ? .invalid(errorMessage: "Enter a valid email address") : .valid)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") {
                if isValidEmail {
                    emailInvalid = false
                    submit(email: email, message: message)
                } else {
                    emailInvalid = true
                }
            }
        }
    }
}

// 8
struct EditProfileScreen: View {
    @State private var isOpen = false
    @State private var name = ""

    func saveProfile(name: String) {}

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
                    saveProfile(name: name)
                    isOpen = false
                }
            }
        }
    }
}
