import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushNotificationsEnabled = false
    /// Stub: saves the preference to the server. Called right away on every change.
    var savePushPreference: (Bool) async -> Void = { _ in }

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushNotificationsEnabled)
        }
        .onChange(of: pushNotificationsEnabled) { newValue in
            Task { await savePushPreference(newValue) }
        }
    }
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    /// `nil` means "no value" (the person cleared the input). Never 0.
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
    @State private var agreedToTerms = false
    @State private var didAttemptSubmit = false
    /// Stub: creates the account on the server.
    var createAccount: () async -> Void = {}

    private var termsValidation: CanonValidation {
        didAttemptSubmit && !agreedToTerms
            ? .invalid(errorMessage: "You must agree to continue")
            : .valid
    }

    var body: some View {
        Form {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreedToTerms,
                          required: true,
                          validation: termsValidation)
            CanonButton("Create account") { submit() }
        }
    }

    private func submit() {
        didAttemptSubmit = true
        guard agreedToTerms else { return }
        Task { await createAccount() }
    }
}

// MARK: - 4. Message list toolbar

struct MessageListToolbarScreen: View {
    @State private var isDeleting = false
    /// Stub: deletes the currently selected messages on the server.
    var deleteSelectedMessages: () async -> Void = {}

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        CanonIconButton(Image(systemName: "trash"),
                                        accessibilityLabel: "Delete selected messages",
                                        variant: .destructive,
                                        pending: isDeleting,
                                        pendingLabel: "Deleting messages") {
                            delete()
                        }
                    }
                }
        }
    }

    private func delete() {
        guard !isDeleting else { return }
        isDeleting = true
        Task {
            await deleteSelectedMessages()
            isDeleting = false
        }
    }
}

// MARK: - 5. Shipping method

/// Stable identifiers for shipping methods. The raw value is stored, never the display text.
enum ShippingMethod: String, Hashable, CaseIterable {
    case standard
    case express
    case dawn
}

final class ShippingOrderModel: ObservableObject {
    @Published var shippingMethod: ShippingMethod?
}

struct ShippingMethodScreen: View {
    @StateObject private var order = ShippingOrderModel()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: $order.shippingMethod,
                            orientation: .horizontal,
                            required: true) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
            }
        }
    }
}

// MARK: - 6. Country picker

private struct CountryOption {
    let code: String
    let name: String
}

private enum CountryCatalog {
    static let all: [CountryOption] = Locale.Region.isoRegions
        .filter { $0.isISORegion }
        .map { region in
            CountryOption(
                code: region.identifier,
                name: Locale.current.localizedString(forRegionCode: region.identifier) ?? region.identifier
            )
        }
        .sorted { $0.name < $1.name }
}

struct CountryPickerScreen: View {
    /// ISO 3166-1 alpha-2 country code, `nil` before a choice.
    @State private var countryCode: String?

    var body: some View {
        Form {
            CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
                for country in CountryCatalog.all {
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
    @State private var didSubmit = false
    /// Stub: sends the support request.
    var sendMessage: (String, String) async -> Void = { _, _ in }

    private var emailValidation: CanonValidation {
        didSubmit && !Self.isValidEmail(email)
            ? .invalid(errorMessage: "Enter a valid email address")
            : .valid
    }

    var body: some View {
        Form {
            CanonTextField("Email",
                           text: $email,
                           type: .email,
                           required: true,
                           validation: emailValidation)
                .textContentType(.emailAddress)
            CanonTextArea("Message", text: $message, rows: 6, required: true)
            CanonButton("Send message") { submit() }
        }
    }

    private func submit() {
        didSubmit = true
        guard Self.isValidEmail(email) else { return }
        let address = email
        let body = message
        Task { await sendMessage(address, body) }
    }

    static func isValidEmail(_ value: String) -> Bool {
        value.range(of: #"^[^@\s]+@[^@\s]+\.[^@\s]+$"#, options: .regularExpression) != nil
    }
}

// MARK: - 8. Edit profile

struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""
    /// Stub: saves the profile name on the server.
    var saveProfile: (String) async -> Void = { _ in }

    var body: some View {
        VStack {
            CanonButton("Edit profile") { isEditing = true }
        }
        .canonDialog(open: $isEditing, closeOnInteractOutside: false) {
            CanonDialog(
                title: "Edit profile",
                description: "Changes are visible to your followers",
                content: {
                    CanonTextField("Name", text: $name, required: true)
                },
                footer: {
                    CanonDialogClose("Close")
                    CanonButton("Save") {
                        isEditing = false
                        let newName = name
                        Task { await saveProfile(newName) }
                    }
                }
            )
        }
    }
}
