import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    /// Stub: persists the preference to the server. Wire to the network layer.
    var savePushPreference: (Bool) async throws -> Void = { _ in }

    var body: some View {
        Form {
            CanonSwitch(
                "Push notifications",
                checked: Binding(
                    get: { pushEnabled },
                    set: { setPushEnabled($0) }
                )
            )
        }
    }

    private func setPushEnabled(_ newValue: Bool) {
        let previous = pushEnabled
        pushEnabled = newValue
        Task {
            do {
                try await savePushPreference(newValue)
            } catch {
                pushEnabled = previous
            }
        }
    }
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    /// nil means the field is empty (no value); otherwise a quantity from 1 to 10.
    @State private var quantity: Double? = 1

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            CanonNumberField(
                "Quantity",
                value: $quantity,
                minValue: 1,
                maxValue: 10,
                step: 1
            )
            Text("Max 10 per order")
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}

// MARK: - 3. Sign-up terms

struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showsError = false

    /// Stub: creates the account. Only called when the terms are agreed to.
    var onCreateAccount: () async throws -> Void = {}

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreed,
                required: true,
                validation: termsValidation
            )
            CanonButton("Create account") {
                createAccount()
            }
        }
        .padding()
    }

    private var termsValidation: CanonValidation {
        showsError && !agreed
            ? .invalid(errorMessage: "You must agree to continue")
            : .valid
    }

    private func createAccount() {
        guard agreed else {
            showsError = true
            return
        }
        Task {
            try? await onCreateAccount()
        }
    }
}

// MARK: - 4. Message list toolbar

typealias MessageID = String

struct InboxMessage: Identifiable, Hashable {
    let id: MessageID
    let title: String
}

struct MessageListToolbarScreen: View {
    let messages: [InboxMessage]
    @State private var selection = Set<MessageID>()
    @State private var isDeleting = false

    /// Stub: deletes the given messages on the server. Wire to the network layer.
    var deleteMessages: ([MessageID]) async throws -> Void = { _ in }

    var body: some View {
        NavigationStack {
            List(messages, selection: $selection) { message in
                Text(message.title)
            }
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    HStack {
                        if isDeleting {
                            ProgressView()
                        }
                        CanonIconButton(
                            Image(systemName: "trash"),
                            accessibilityLabel: "Delete selected messages",
                            pending: isDeleting,
                            pendingLabel: "Deleting messages",
                            action: { deleteSelected() }
                        )
                    }
                }
            }
        }
    }

    private func deleteSelected() {
        guard !isDeleting, !selection.isEmpty else { return }
        isDeleting = true
        let ids = Array(selection)
        Task {
            defer { isDeleting = false }
            do {
                try await deleteMessages(ids)
                selection = []
            } catch {
                // Keep the selection so the user can retry.
            }
        }
    }
}

// MARK: - 5. Shipping method

enum ShippingMethod: String, Hashable, CaseIterable {
    // Raw values are the stable identifiers stored in the order model.
    case standard
    case express
    case dawnDelivery = "dawn_delivery"
}

final class ShippingOrderDraft: ObservableObject {
    @Published var shippingMethod: ShippingMethod? = nil
}

struct ShippingMethodScreen: View {
    @StateObject private var order = ShippingOrderDraft()

    var body: some View {
        VStack(alignment: .leading) {
            CanonRadioGroup(
                "Shipping method",
                selection: $order.shippingMethod,
                orientation: .horizontal,
                required: true
            ) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawnDelivery)
            }
        }
        .padding()
    }
}

// MARK: - 6. Country picker

struct CountryItem: Hashable {
    let code: String   // ISO 3166-1 alpha-2
    let name: String
}

struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private let countries: [CountryItem] = Locale.Region.isoRegions
        .map { $0.identifier }
        .filter { $0.count == 2 }
        .map { code in
            CountryItem(
                code: code,
                name: Locale.current.localizedString(forRegionCode: code) ?? code
            )
        }
        .sorted { $0.name < $1.name }

    var body: some View {
        CanonSelect(
            "Country",
            selection: $countryCode,
            placeholder: "Select a country",
            required: true
        ) {
            for country in countries {
                CanonSelectItem(country.name, id: country.code)
            }
        }
        .padding()
    }
}

// MARK: - 7. Contact form

struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var submitted = false

    /// Stub: sends the support request. Wire to the network layer.
    var onSubmit: (_ email: String, _ message: String) async throws -> Void = { _, _ in }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CanonTextField(
                "Email address",
                text: $email,
                type: .email,
                required: true,
                validation: emailValidation
            )
            CanonTextArea(
                "Message",
                text: $message,
                rows: 6
            )
            CanonButton("Send message") {
                submit()
            }
        }
        .padding()
    }

    private var emailIsValid: Bool {
        email.range(of: #"^[^@\s]+@[^@\s]+\.[^@\s]+$"#, options: .regularExpression) != nil
    }

    private var emailValidation: CanonValidation {
        submitted && !emailIsValid
            ? .invalid(errorMessage: "Enter a valid email address")
            : .valid
    }

    private func submit() {
        submitted = true
        guard emailIsValid else { return }
        let sentEmail = email
        let sentMessage = message
        Task {
            try? await onSubmit(sentEmail, sentMessage)
        }
    }
}

// MARK: - 8. Edit profile

struct EditProfileScreen: View {
    @State private var showsEditor = false
    @State private var draftName = ""

    /// Stub: saves the profile name. Wire to the network layer.
    var onSave: (String) async throws -> Void = { _ in }

    var body: some View {
        VStack {
            CanonButton("Edit profile") {
                showsEditor = true
            }
        }
        .canonDialog(open: $showsEditor, closeOnInteractOutside: false) {
            CanonDialog(
                title: "Edit profile",
                description: "Changes are visible to your followers",
                content: {
                    CanonTextField("Name", text: $draftName)
                },
                footer: {
                    CanonDialogClose("Close")
                    CanonButton("Save") {
                        save()
                    }
                }
            )
        }
    }

    private func save() {
        let name = draftName
        Task {
            do {
                try await onSave(name)
                showsEditor = false
            } catch {
                // Keep the dialog open so the edits are not lost.
            }
        }
    }
}
