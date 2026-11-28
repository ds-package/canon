import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushEnabled: Bool
    /// Stub for the server call. Invoked immediately on every flip.
    var savePreference: (Bool) async -> Void

    init(initiallyEnabled: Bool = false,
         savePreference: @escaping (Bool) async -> Void = { _ in }) {
        _pushEnabled = State(initialValue: initiallyEnabled)
        self.savePreference = savePreference
    }

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { newValue in
            Task { await savePreference(newValue) }
        }
    }
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    /// `nil` means the input is empty; a value means a number was entered.
    @State private var quantity: Double?

    init(initialQuantity: Int = 1) {
        _quantity = State(initialValue: Double(initialQuantity))
    }

    var body: some View {
        Form {
            CanonNumberField("Quantity",
                             value: $quantity,
                             minValue: 1,
                             maxValue: 10,
                             step: 1)
            Text("Max 10 per order")
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
    }
}

// MARK: - 3. Sign-up terms

struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showAgreementError = false
    /// Stub for account creation. Not called unless the agreement is checked.
    var createAccount: () async -> Void

    init(createAccount: @escaping () async -> Void = {}) {
        self.createAccount = createAccount
    }

    private let agreementErrorMessage = "You must agree to continue"

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreed,
                          required: true,
                          validation: showAgreementError
                              ? .invalid(errorMessage: agreementErrorMessage)
                              : .valid)
            if showAgreementError {
                Text(agreementErrorMessage)
                    .font(.footnote)
                    .foregroundStyle(.red)
            }
            CanonButton("Create account") {
                guard agreed else {
                    showAgreementError = true
                    return
                }
                showAgreementError = false
                Task { await createAccount() }
            }
        }
        .padding()
    }
}

// MARK: - 4. Message list toolbar (delete)

struct MessageListToolbarScreen: View {
    @State private var isDeleting = false
    /// Stub for the delete request. Runs with the selected messages.
    var deleteSelectedMessages: () async -> Void

    init(deleteSelectedMessages: @escaping () async -> Void = {}) {
        self.deleteSelectedMessages = deleteSelectedMessages
    }

    var body: some View {
        NavigationStack {
            List {}
                .navigationTitle("Messages")
                .toolbar {
                    ToolbarItem(placement: .navigationBarTrailing) {
                        HStack(spacing: 8) {
                            if isDeleting {
                                ProgressView()
                            }
                            CanonIconButton(Image(systemName: "trash"),
                                            accessibilityLabel: "Delete selected messages",
                                            pending: isDeleting) {
                                deleteTapped()
                            }
                        }
                    }
                }
        }
    }

    private func deleteTapped() {
        guard !isDeleting else { return }
        isDeleting = true
        Task {
            await deleteSelectedMessages()
            isDeleting = false
        }
    }
}

// MARK: - 5. Shipping method

/// rawValue is the stable identifier stored in the order; `title` is display text only.
enum ShippingMethod: String, CaseIterable, Hashable {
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

final class OrderModel: ObservableObject {
    @Published var shippingMethod: ShippingMethod?
}

struct ShippingMethodScreen: View {
    @StateObject private var order = OrderModel()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: $order.shippingMethod,
                            orientation: .horizontal) {
                CanonRadioOption(ShippingMethod.standard.title, value: ShippingMethod.standard)
                CanonRadioOption(ShippingMethod.express.title, value: ShippingMethod.express)
                CanonRadioOption(ShippingMethod.dawnDelivery.title, value: ShippingMethod.dawnDelivery)
            }
        }
    }
}

// MARK: - 6. Country picker

struct CountryPickerScreen: View {
    /// ISO 3166-1 alpha-2 code of the chosen country; `nil` until the user chooses.
    @State private var countryCode: String?

    private static let countries: [(code: String, name: String)] = Locale.Region.isoRegions
        .map { region in
            (code: region.identifier,
             name: Locale.current.localizedString(forRegionCode: region.identifier) ?? region.identifier)
        }
        .sorted { $0.name < $1.name }

    private var selectedName: String? {
        guard let code = countryCode else { return nil }
        return Locale.current.localizedString(forRegionCode: code)
    }

    var body: some View {
        Form {
            CanonSelect(selectedName ?? "Select a country",
                        selection: $countryCode,
                        placeholder: "Select a country") {
                return Self.countries.map { CanonSelectItem($0.name, id: $0.code) }
            }
        }
    }
}

// MARK: - 7. Contact form

struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var showEmailError = false
    /// Stub for sending the support request.
    var submit: (_ email: String, _ message: String) async -> Void

    init(submit: @escaping (_ email: String, _ message: String) async -> Void = { _, _ in }) {
        self.submit = submit
    }

    private let emailErrorMessage = "Enter a valid email address"

    var body: some View {
        Form {
            CanonTextField("Email",
                           text: $email,
                           type: .email,
                           required: true,
                           validation: showEmailError
                               ? .invalid(errorMessage: emailErrorMessage)
                               : .valid)
            if showEmailError {
                Text(emailErrorMessage)
                    .font(.footnote)
                    .foregroundStyle(.red)
            }
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") {
                sendTapped()
            }
        }
    }

    private func sendTapped() {
        showEmailError = !Self.isValidEmail(email)
        guard !showEmailError else { return }
        let submittedEmail = email
        let submittedMessage = message
        Task { await submit(submittedEmail, submittedMessage) }
    }

    static func isValidEmail(_ value: String) -> Bool {
        value.range(of: #"^[^@\s]+@[^@\s]+\.[^@\s]+$"#, options: .regularExpression) != nil
    }
}

// MARK: - 8. Edit profile overlay

struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""
    /// Stub for saving the profile name.
    var saveName: (String) async -> Void

    init(saveName: @escaping (String) async -> Void = { _ in }) {
        self.saveName = saveName
    }

    var body: some View {
        VStack {
            CanonButton("Edit profile") {
                isEditing = true
            }
        }
        .canonDialog(open: $isEditing, closeOnInteractOutside: false) {
            CanonDialog(title: "Edit profile",
                        description: "Changes are visible to your followers",
                        closeIconAccessibilityLabel: "Close") {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Cancel")
                CanonButton("Save") {
                    saveTapped()
                }
            }
        }
    }

    private func saveTapped() {
        let submittedName = name
        Task {
            await saveName(submittedName)
            isEditing = false
        }
    }
}
