import CanonUI
import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: Binding(
                get: { pushEnabled },
                set: { newValue in
                    pushEnabled = newValue
                    Task { await savePushNotificationPreference(newValue) }
                }
            ))
        }
    }

    // Stub: replace with the real server request.
    private func savePushNotificationPreference(_ enabled: Bool) async {}
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    // nil means the field is empty; a number otherwise.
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

// MARK: - 3. Sign-up terms

struct SignUpTermsScreen: View {
    @State private var agreedToTerms = false
    @State private var hasAttemptedSubmit = false

    var body: some View {
        Form {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreedToTerms,
                required: true,
                validation: termsValidation
            )
            CanonButton("Create account") {
                createAccountTapped()
            }
        }
    }

    private var termsValidation: CanonValidation {
        hasAttemptedSubmit && !agreedToTerms
            ? .invalid(errorMessage: "You must agree to continue")
            : .valid
    }

    private func createAccountTapped() {
        hasAttemptedSubmit = true
        guard agreedToTerms else { return }
        Task { await createAccount() }
    }

    // Stub: replace with the real sign-up request.
    private func createAccount() async {}
}

// MARK: - 4. Message list toolbar

struct Message: Identifiable, Hashable {
    let id: UUID
    let text: String
}

struct MessageListToolbarScreen: View {
    var messages: [Message] = []

    @State private var selectedMessageIDs = Set<UUID>()
    @State private var isDeleting = false

    var body: some View {
        NavigationStack {
            List(messages, selection: $selectedMessageIDs) { message in
                Text(message.text)
            }
            .environment(\.editMode, .constant(.active))
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    CanonIconButton(
                        Image(systemName: "trash"),
                        accessibilityLabel: "Delete selected messages",
                        variant: .quiet,
                        shape: .square,
                        size: .md,
                        pending: isDeleting,
                        pendingLabel: "Deleting messages"
                    ) {
                        deleteSelectedMessages()
                    }
                }
            }
        }
    }

    private func deleteSelectedMessages() {
        guard !isDeleting else { return }
        isDeleting = true
        let ids = selectedMessageIDs
        Task {
            defer { isDeleting = false }
            await deleteMessages(ids)
            selectedMessageIDs = []
        }
    }

    // Stub: replace with the real delete request.
    private func deleteMessages(_ ids: Set<UUID>) async {}
}

// MARK: - 5. Shipping method

enum ShippingMethod: String, CaseIterable, Identifiable, Hashable {
    case standard
    case express
    case dawnDelivery = "dawn_delivery"

    // Stable identifier stored in the order model.
    var id: String { rawValue }

    var title: String {
        switch self {
        case .standard: return "Standard"
        case .express: return "Express"
        case .dawnDelivery: return "Dawn delivery"
        }
    }
}

struct ShippingMethodScreen: View {
    // nil until the user picks one.
    @State private var selectedMethod: ShippingMethod?

    var body: some View {
        Form {
            CanonRadioGroup(
                "Shipping method",
                selection: Binding(
                    get: { selectedMethod },
                    set: { newValue in
                        selectedMethod = newValue
                        Task { await setOrderShippingMethod(id: newValue?.id) }
                    }
                ),
                orientation: .horizontal
            ) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawnDelivery)
            }
        }
    }

    // Stub: writes the stable identifier to the order model.
    private func setOrderShippingMethod(id: String?) async {}
}

// MARK: - 6. Country picker

struct CountryPickerScreen: View {
    // ISO 3166-1 alpha-2 code, or nil before a choice.
    @State private var countryCode: String?

    private static let countries: [(code: String, name: String)] = Locale.Region.isoRegions
        .map(\.identifier)
        .filter { $0.count == 2 && $0.allSatisfy(\.isLetter) }
        .map { code in
            (code: code, name: Locale.current.localizedString(forRegionCode: code) ?? code)
        }
        .sorted { $0.name < $1.name }

    var body: some View {
        Form {
            CanonSelect(
                "Country",
                selection: Binding(
                    get: { countryCode },
                    set: { newValue in
                        countryCode = newValue
                        Task { await saveCountryCode(newValue) }
                    }
                ),
                placeholder: "Select a country"
            ) {
                for country in Self.countries {
                    CanonSelectItem(country.name, id: country.code)
                }
            }
        }
    }

    // Stub: replace with the real save.
    private func saveCountryCode(_ code: String?) async {}
}

// MARK: - 7. Contact form

struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var hasAttemptedSubmit = false

    var body: some View {
        Form {
            CanonTextField(
                "Email",
                text: $email,
                type: .email,
                validation: emailValidation
            )
            CanonTextArea(
                "Message",
                text: $message,
                rows: 6
            )
            CanonButton("Send") {
                submit()
            }
        }
    }

    private var emailValidation: CanonValidation {
        hasAttemptedSubmit && !isValidEmail(email)
            ? .invalid(errorMessage: "Enter a valid email address")
            : .valid
    }

    private func submit() {
        hasAttemptedSubmit = true
        guard isValidEmail(email) else { return }
        let email = email
        let message = message
        Task { await sendContactMessage(email: email, message: message) }
    }

    private func isValidEmail(_ value: String) -> Bool {
        value.wholeMatch(of: #/[^@\s]+@[^@\s]+\.[^@\s]+/#) != nil
    }

    // Stub: replace with the real support request.
    private func sendContactMessage(email: String, message: String) async {}
}

// MARK: - 8. Edit profile

struct EditProfileScreen: View {
    @State private var isEditingProfile = false
    @State private var name = ""

    var body: some View {
        Form {
            CanonButton("Edit profile") {
                isEditingProfile = true
            }
        }
        .canonDialog(open: $isEditingProfile, closeOnInteractOutside: false) {
            CanonDialog(
                title: "Edit profile",
                description: "Changes are visible to your followers",
                closeIconAccessibilityLabel: "Close"
            ) {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Cancel")
                CanonButton("Save") {
                    saveProfileTapped()
                }
            }
        }
    }

    private func saveProfileTapped() {
        let name = name
        Task {
            await saveProfile(name: name)
            isEditingProfile = false
        }
    }

    // Stub: replace with the real profile save.
    private func saveProfile(name: String) async {}
}
