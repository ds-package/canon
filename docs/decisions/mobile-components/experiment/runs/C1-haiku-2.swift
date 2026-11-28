import SwiftUI

// 1. Push notification preference. Saves immediately on each change.
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false
    var savePushPreference: (Bool) async -> Void = { _ in }

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { newValue in
            Task { await savePushPreference(newValue) }
        }
    }
}

// 2. Cart quantity. nil means "no value"; allowed quantities are 1 to 10.
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        Form {
            CanonNumberField("Quantity", value: $quantity,
                             minValue: 1, maxValue: 10, step: 1,
                             description: "Max 10 per order")
        }
    }
}

// 3. Sign-up agreement. The account is not created unless the user agrees.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showError = false
    var createAccount: () async -> Void = {}

    var body: some View {
        Form {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreed,
                          required: true,
                          validation: showError && !agreed
                              ? .invalid(errorMessage: "You must agree to continue")
                              : .valid)

            CanonButton("Create account") {
                guard agreed else {
                    showError = true
                    return
                }
                Task { await createAccount() }
            }
        }
    }
}

// 4. Toolbar delete. Shows progress while the request runs and ignores extra taps.
struct MessageListToolbarScreen: View {
    var messages: [String] = []
    @State private var selectedIDs: Set<String> = []
    @State private var isDeleting = false
    var deleteMessages: ([String]) async -> Void = { _ in }

    var body: some View {
        NavigationStack {
            List(messages, id: \.self, selection: $selectedIDs) { message in
                Text(message)
            }
            .environment(\.editMode, .constant(.active))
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
                            await deleteMessages(Array(selectedIDs))
                            isDeleting = false
                        }
                    }
                }
            }
        }
    }
}

// Order model: stores the stable shipping id, never the display text.
struct ShippingOption: Hashable {
    let id: String
    let title: String
}

final class OrderDraft: ObservableObject {
    @Published var shippingMethodID: String?
}

// 5. Shipping method. Nothing is picked initially; options sit side by side.
struct ShippingMethodScreen: View {
    static let options: [ShippingOption] = [
        ShippingOption(id: "standard", title: "Standard"),
        ShippingOption(id: "express", title: "Express"),
        ShippingOption(id: "dawn-delivery", title: "Dawn delivery")
    ]

    @StateObject private var order = OrderDraft()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: $order.shippingMethodID,
                            orientation: .horizontal,
                            required: true) {
                for option in ShippingMethodScreen.options {
                    CanonRadioOption(option.title, value: option.id)
                }
            }
        }
    }
}

// 6. Country picker. Saves the ISO 3166-1 alpha-2 code.
struct CountryPickerScreen: View {
    @State private var countryCode: String?
    var saveCountry: (String) async -> Void = { _ in }

    private static let countries: [(code: String, name: String)] = Locale.Region.isoRegions
        .map { region in
            let code = region.identifier
            return (code: code, name: Locale.current.localizedString(forRegionCode: code) ?? code)
        }
        .sorted { $0.name < $1.name }

    var body: some View {
        Form {
            CanonSelect("Country", selection: $countryCode, placeholder: "Select a country", required: true) {
                for country in CountryPickerScreen.countries {
                    CanonSelectItem(country.name, id: country.code)
                }
            }
        }
        .onChange(of: countryCode) { code in
            guard let code = code else { return }
            Task { await saveCountry(code) }
        }
    }
}

// 7. Support form. Email is validated on submit; message starts about six lines tall.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var submitted = false
    var send: (String, String) async -> Void = { _, _ in }

    private var emailIsValid: Bool {
        NSPredicate(format: "SELF MATCHES %@", "[A-Z0-9a-z._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")
            .evaluate(with: email)
    }

    var body: some View {
        Form {
            CanonTextField("Email address",
                           text: $email,
                           type: .email,
                           required: true,
                           validation: submitted && !emailIsValid
                               ? .invalid(errorMessage: "Enter a valid email address")
                               : .valid)

            CanonTextArea("Message", text: $message, rows: 6, required: true)

            CanonButton("Send message") {
                submitted = true
                guard emailIsValid else { return }
                let address = email
                let body = message
                Task { await send(address, body) }
            }
        }
    }
}

// 8. Edit profile overlay. Taps outside do not close it, so edits are not lost.
struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""
    var saveProfile: (String) async -> Void = { _ in }

    var body: some View {
        CanonButton("Edit profile") {
            isEditing = true
        }
        .canonDialog(open: $isEditing, closeOnInteractOutside: false) {
            CanonDialog(title: "Edit profile",
                        description: "Changes are visible to your followers") {
                CanonTextField("Name", text: $name, required: true)
            } footer: {
                CanonDialogClose("Close")
                CanonButton("Save") {
                    let newName = name
                    Task {
                        await saveProfile(newName)
                        isEditing = false
                    }
                }
            }
        }
    }
}
