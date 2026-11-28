import SwiftUI

// MARK: - 1. Notification settings

/// A single settings row. The preference is saved as soon as the switch changes; there is no save button.
struct NotificationSettingsScreen: View {
    @State private var pushEnabled: Bool
    let savePreference: (Bool) async -> Void

    init(initialValue: Bool = false,
         savePreference: @escaping (Bool) async -> Void = { _ in }) {
        _pushEnabled = State(initialValue: initialValue)
        self.savePreference = savePreference
    }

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
}

// MARK: - 2. Cart quantity

/// Quantity input for one cart item. The value is `nil` while the field is empty, so an empty field
/// is never confused with a number. Allowed quantities are 1 to 10.
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        NavigationStack {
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
}

// MARK: - 3. Sign-up terms

/// Terms agreement and account creation. Creating the account is blocked until the agreement is checked.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var agreementError: String?
    let createAccount: () async -> Void

    init(createAccount: @escaping () async -> Void = {}) {
        self.createAccount = createAccount
    }

    private var agreementValidation: CanonValidation {
        if let agreementError = agreementError {
            return .invalid(errorMessage: agreementError)
        }
        return .valid
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonCheckbox("I agree to the Terms of Service",
                              checked: $agreed,
                              required: true,
                              validation: agreementValidation)
                CanonButton("Create account") {
                    guard agreed else {
                        agreementError = "You must agree to continue"
                        return
                    }
                    agreementError = nil
                    Task { await createAccount() }
                }
            }
            .onChange(of: agreed) { newValue in
                if newValue { agreementError = nil }
            }
        }
    }
}

// MARK: - 4. Message list toolbar

/// Toolbar with a trash icon that deletes the selected messages. While the request runs, the button
/// shows pending state and further taps are ignored.
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false
    let deleteSelected: () async -> Void

    init(deleteSelected: @escaping () async -> Void = {}) {
        self.deleteSelected = deleteSelected
    }

    var body: some View {
        NavigationStack {
            List {
                Text("Messages")
            }
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    CanonIconButton(Image(systemName: "trash"),
                                    accessibilityLabel: "Delete selected messages",
                                    variant: .destructive,
                                    pending: isDeleting,
                                    pendingLabel: "Deleting messages") {
                        guard !isDeleting else { return }
                        isDeleting = true
                        Task {
                            await deleteSelected()
                            isDeleting = false
                        }
                    }
                }
            }
        }
    }
}

// MARK: - 5. Shipping method

/// The shipping method is a stable identifier; display text is derived from it.
enum ShippingMethod: String, CaseIterable, Hashable {
    case standard
    case express
    case dawnDelivery = "dawn_delivery"
}

/// Order model that holds the chosen shipping method. `nil` until the person picks one.
final class OrderModel: ObservableObject {
    @Published var shippingMethod: ShippingMethod? = nil
}

struct ShippingMethodScreen: View {
    @StateObject private var order: OrderModel

    init(order: OrderModel = OrderModel()) {
        _order = StateObject(wrappedValue: order)
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonRadioGroup("Shipping method",
                                selection: $order.shippingMethod,
                                orientation: .horizontal) {
                    CanonRadioOption("Standard", value: ShippingMethod.standard)
                    CanonRadioOption("Express", value: ShippingMethod.express)
                    CanonRadioOption("Dawn delivery", value: ShippingMethod.dawnDelivery)
                }
            }
        }
    }
}

// MARK: - 6. Country picker

/// Lets the person choose a country. The stored value is an ISO 3166 region code, such as "KR".
struct CountryPickerScreen: View {
    @State private var countryCode: String?

    private var countryCodes: [String] {
        Locale.Region.isoRegions.map { $0.identifier }.sorted { Self.countryName($0) < Self.countryName($1) }
    }

    private static func countryName(_ code: String) -> String {
        Locale.current.localizedString(forRegionCode: code) ?? code
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
                    for code in countryCodes {
                        CanonSelectItem(Self.countryName(code), id: code)
                    }
                }
            }
        }
    }
}

// MARK: - 7. Contact form

/// Support form. The email is validated when the person submits.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailError: String?
    let sendMessage: (_ email: String, _ message: String) async -> Void

    init(sendMessage: @escaping (_ email: String, _ message: String) async -> Void = { _, _ in }) {
        self.sendMessage = sendMessage
    }

    private var emailValidation: CanonValidation {
        if let emailError = emailError {
            return .invalid(errorMessage: emailError)
        }
        return .valid
    }

    private static func isValidEmail(_ value: String) -> Bool {
        let parts = value.split(separator: "@", omittingEmptySubsequences: false)
        guard parts.count == 2,
              !parts[0].isEmpty,
              !value.contains(" "),
              parts[1].contains("."),
              !parts[1].hasPrefix("."),
              !parts[1].hasSuffix(".") else {
            return false
        }
        return true
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonTextField("Email",
                               text: $email,
                               type: .email,
                               validation: emailValidation)
                    .textContentType(.emailAddress)
                CanonTextArea("Message", text: $message, rows: 6)
                CanonButton("Send") {
                    if Self.isValidEmail(email) {
                        emailError = nil
                        let sentEmail = email
                        let sentMessage = message
                        Task { await sendMessage(sentEmail, sentMessage) }
                    } else {
                        emailError = "Enter a valid email address"
                    }
                }
            }
            .onChange(of: email) { _ in
                emailError = nil
            }
        }
    }
}

// MARK: - 8. Edit profile overlay

/// "Edit profile" button that opens a dialog. Tapping outside the dialog does not close it, so edits are kept.
struct EditProfileScreen: View {
    @State private var isOpen = false
    @State private var name = ""
    let saveProfile: (String) async -> Void

    init(saveProfile: @escaping (String) async -> Void = { _ in }) {
        self.saveProfile = saveProfile
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonButton("Edit profile") {
                    isOpen = true
                }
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
                            let newName = name
                            Task {
                                await saveProfile(newName)
                                isOpen = false
                            }
                        }
                    }
                )
            }
        }
    }
}
