import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushEnabled: Bool
    /// Stub: saves the push preference to the server.
    let savePreference: (Bool) async -> Void

    init(initialPushEnabled: Bool = false,
         savePreference: @escaping (Bool) async -> Void = { _ in }) {
        _pushEnabled = State(initialValue: initialPushEnabled)
        self.savePreference = savePreference
    }

    var body: some View {
        Form {
            CanonSwitch("Push notifications",
                        checked: $pushEnabled,
                        description: "Get a push notification for new messages.")
        }
        .onChange(of: pushEnabled) { newValue in
            Task { await savePreference(newValue) }
        }
    }
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    /// `nil` means the field is empty; a number is always a Double value.
    @State private var quantity: Double? = 1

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
    @State private var submitAttempted = false
    /// Stub: creates the account on the server.
    let createAccount: () async -> Void

    init(createAccount: @escaping () async -> Void = {}) {
        self.createAccount = createAccount
    }

    private var termsValidation: CanonValidation {
        submitAttempted && !agreed
            ? .invalid(errorMessage: "You must agree to continue")
            : .valid
    }

    var body: some View {
        Form {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreed,
                          required: true,
                          validation: termsValidation)
            CanonButton("Create account") {
                submitAttempted = true
                guard agreed else { return }
                Task { await createAccount() }
            }
        }
    }
}

// MARK: - 4. Message list toolbar

struct MessageListToolbarScreen: View {
    @State private var isDeleting = false
    /// Stub: deletes the selected messages on the server.
    let deleteSelectedMessages: () async -> Void

    init(deleteSelectedMessages: @escaping () async -> Void = {}) {
        self.deleteSelectedMessages = deleteSelectedMessages
    }

    var body: some View {
        List {}
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    CanonIconButton(Image(systemName: "trash"),
                                    accessibilityLabel: "Delete selected messages",
                                    variant: .destructive,
                                    pending: isDeleting,
                                    pendingLabel: "Deleting messages") {
                        deleteSelected()
                    }
                }
            }
    }

    private func deleteSelected() {
        guard !isDeleting else { return }
        isDeleting = true
        Task {
            await deleteSelectedMessages()
            isDeleting = false
        }
    }
}

// MARK: - 5. Shipping method

/// The order model. The shipping method is stored as a stable identifier, never as display text.
struct OrderDraft {
    var shippingMethodID: String? = nil
}

struct ShippingMethodScreen: View {
    /// `nil` until the person picks a method.
    @State private var order = OrderDraft()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: $order.shippingMethodID,
                            orientation: .horizontal) {
                CanonRadioOption("Standard", value: "standard")
                CanonRadioOption("Express", value: "express")
                CanonRadioOption("Dawn delivery", value: "dawn_delivery")
            }
        }
    }
}

// MARK: - 6. Country picker

struct CountryPickerScreen: View {
    /// ISO 3166-1 alpha-2 code of the chosen country, `nil` before a choice.
    @State private var countryCode: String? = nil

    private var countries: [(code: String, name: String)] {
        Locale.isoRegionCodes
            .map { code in
                (code: code, name: Locale.current.localizedString(forRegionCode: code) ?? code)
            }
            .sorted { $0.name < $1.name }
    }

    var body: some View {
        Form {
            CanonSelect("Country",
                        selection: $countryCode,
                        placeholder: "Select a country") {
                for country in countries {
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
    @State private var submitAttempted = false
    /// Stub: sends the support message.
    let sendMessage: (_ email: String, _ message: String) async -> Void

    init(sendMessage: @escaping (_ email: String, _ message: String) async -> Void = { _, _ in }) {
        self.sendMessage = sendMessage
    }

    static func isValidEmail(_ value: String) -> Bool {
        value.range(of: #"^[^@\s]+@[^@\s]+\.[^@\s]+$"#, options: .regularExpression) != nil
    }

    private var emailValidation: CanonValidation {
        submitAttempted && !Self.isValidEmail(email)
            ? .invalid(errorMessage: "Enter a valid email address")
            : .valid
    }

    var body: some View {
        Form {
            CanonTextField("Email",
                           text: $email,
                           type: .email,
                           validation: emailValidation)
                .textContentType(.emailAddress)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") {
                submitAttempted = true
                guard Self.isValidEmail(email) else { return }
                let sentEmail = email
                let sentMessage = message
                Task { await sendMessage(sentEmail, sentMessage) }
            }
        }
    }
}

// MARK: - 8. Edit profile

struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""
    @State private var isSaving = false
    /// Stub: saves the profile name on the server.
    let saveProfile: (String) async -> Void

    init(saveProfile: @escaping (String) async -> Void = { _ in }) {
        self.saveProfile = saveProfile
    }

    var body: some View {
        CanonButton("Edit profile") {
            isEditing = true
        }
        .canonDialog(open: $isEditing, closeOnInteractOutside: false) {
            CanonDialog(title: "Edit profile",
                        description: "Changes are visible to your followers",
                        closeIconAccessibilityLabel: "Close") {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Cancel")
                CanonButton("Save", pending: isSaving, pendingLabel: "Saving profile") {
                    save()
                }
            }
        }
    }

    private func save() {
        guard !isSaving else { return }
        isSaving = true
        Task {
            await saveProfile(name)
            isSaving = false
            isEditing = false
        }
    }
}
