import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { newValue in
            // Saved immediately; there is no save button on this screen.
            Task { await savePushPreference(newValue) }
        }
    }

    // Stub: replace with the server request.
    func savePushPreference(_ enabled: Bool) async {}
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    // nil means "no value" (the field is empty); otherwise the quantity.
    @State private var quantity: Double? = 1

    var body: some View {
        Form {
            CanonNumberField("Quantity",
                             value: $quantity,
                             minValue: 1,
                             maxValue: 10,
                             step: 1,
                             description: "Max 10 per order")
        }
    }
}

// MARK: - 3. Sign-up terms

struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showAgreementError = false

    private var agreementValidation: CanonValidation {
        showAgreementError && !agreed
            ? .invalid(errorMessage: "You must agree to continue")
            : .valid
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreed,
                          required: true,
                          validation: agreementValidation)
            CanonButton("Create account") { createAccountTapped() }
        }
        .padding()
    }

    private func createAccountTapped() {
        guard agreed else {
            showAgreementError = true
            return
        }
        Task { await createAccount() }
    }

    // Stub: replace with the account creation request.
    func createAccount() async {}
}

// MARK: - 4. Message list toolbar delete

struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    var body: some View {
        NavigationStack {
            Text("Messages")
                .navigationTitle("Messages")
                .toolbar {
                    ToolbarItem(placement: .navigationBarTrailing) {
                        CanonIconButton(Image(systemName: "trash"),
                                        accessibilityLabel: "Delete selected messages",
                                        variant: .destructive,
                                        pending: isDeleting,
                                        pendingLabel: "Deleting messages") {
                            deleteTapped()
                        }
                    }
                }
        }
    }

    private func deleteTapped() {
        // Ignore further taps while the request is running.
        guard !isDeleting else { return }
        isDeleting = true
        Task {
            await deleteSelectedMessages()
            isDeleting = false
        }
    }

    // Stub: replace with the delete request for the selected messages.
    func deleteSelectedMessages() async {}
}

// MARK: - 5. Shipping method

enum ShippingMethodID: String, Hashable, CaseIterable {
    case standard
    case express
    case dawnDelivery = "dawn_delivery"

    var title: String {
        switch self {
        case .standard: return "Standard"
        case .express: return "Express"
        case .dawnDelivery: return "Dawn delivery"
        }
    }
}

struct CheckoutOrder {
    var shippingMethodID: ShippingMethodID?
}

struct ShippingMethodScreen: View {
    @State private var order = CheckoutOrder()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: $order.shippingMethodID,
                            orientation: .horizontal) {
                CanonRadioOption(ShippingMethodID.standard.title, value: ShippingMethodID.standard)
                CanonRadioOption(ShippingMethodID.express.title, value: ShippingMethodID.express)
                CanonRadioOption(ShippingMethodID.dawnDelivery.title, value: ShippingMethodID.dawnDelivery)
            }
        }
    }
}

// MARK: - 6. Country picker

struct Country: Hashable {
    let code: String // ISO 3166-1 alpha-2
    let name: String

    static let all: [Country] = Locale.Region.isoRegions
        .compactMap { region -> Country? in
            let code = region.identifier
            guard let name = Locale.current.localizedString(forRegionCode: code) else { return nil }
            return Country(code: code, name: name)
        }
        .sorted { $0.name < $1.name }
}

struct CountryPickerScreen: View {
    @State private var countryCode: String?

    var body: some View {
        Form {
            CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
                for country in Country.all {
                    CanonSelectItem(country.name, id: country.code)
                }
            }
        }
    }
}

// MARK: - 7. Contact form

struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var showEmailError = false

    private var emailValidation: CanonValidation {
        showEmailError && !Self.isValidEmail(email)
            ? .invalid(errorMessage: "Enter a valid email address")
            : .valid
    }

    var body: some View {
        Form {
            CanonTextField("Email", text: $email, type: .email, validation: emailValidation)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") { submitTapped() }
        }
    }

    private func submitTapped() {
        showEmailError = true
        guard Self.isValidEmail(email) else { return }
        let sentEmail = email
        let sentMessage = message
        Task { await sendContactMessage(email: sentEmail, message: sentMessage) }
    }

    private static func isValidEmail(_ value: String) -> Bool {
        value.range(of: #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#, options: .regularExpression) != nil
    }

    // Stub: replace with the support request.
    func sendContactMessage(email: String, message: String) async {}
}

// MARK: - 8. Edit profile overlay

struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""

    var body: some View {
        VStack {
            CanonButton("Edit profile", variant: .secondary) { isEditing = true }
        }
        .canonDialog(open: $isEditing, closeOnInteractOutside: false) {
            CanonDialog(
                title: "Edit profile",
                description: "Changes are visible to your followers",
                content: { CanonTextField("Name", text: $name) },
                footer: {
                    CanonDialogClose("Close")
                    CanonButton("Save") { saveTapped() }
                }
            )
        }
    }

    private func saveTapped() {
        Task {
            await saveProfile(name: name)
            isEditing = false
        }
    }

    // Stub: replace with the profile save request.
    func saveProfile(name: String) async {}
}
