import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { enabled in
            Task { await savePushPreference(enabled) }
        }
    }

    // Stub: replace with the server call that stores the preference.
    private func savePushPreference(_ enabled: Bool) async {}
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    // nil means the field is empty; a number means a chosen quantity.
    @State private var quantity: Double? = 1

    var body: some View {
        Form {
            CanonNumberField("Quantity", value: $quantity,
                             minValue: 1, maxValue: 10, step: 1,
                             description: "Max 10 per order")
        }
    }
}

// MARK: - 3. Sign-up terms

struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showTermsError = false

    private var termsValidation: CanonValidation {
        showTermsError && !agreed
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
                guard agreed else {
                    showTermsError = true
                    return
                }
                Task { await createAccount() }
            }
        }
    }

    // Stub: replace with the server call that creates the account.
    private func createAccount() async {}
}

// MARK: - 4. Message list toolbar delete

struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .navigationBarTrailing) {
                        CanonIconButton(Image(systemName: "trash"),
                                        accessibilityLabel: "Delete selected messages",
                                        variant: .destructive,
                                        pending: isDeleting,
                                        pendingLabel: "Deleting messages") {
                            deleteSelectedMessages()
                        }
                    }
                }
        }
    }

    private func deleteSelectedMessages() {
        guard !isDeleting else { return }
        isDeleting = true
        Task {
            await performDelete()
            isDeleting = false
        }
    }

    // Stub: replace with the server call that deletes the selected messages.
    private func performDelete() async {}
}

// MARK: - 5. Shipping method

enum ShippingMethodID {
    static let standard = "standard"
    static let express = "express"
    static let dawnDelivery = "dawn_delivery"
}

struct OrderDraft {
    // Stable identifier, never the display text. nil until the person chooses.
    var shippingMethodID: String?
}

struct ShippingMethodScreen: View {
    @State private var order = OrderDraft()

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: $order.shippingMethodID,
                            orientation: .horizontal,
                            required: true) {
                CanonRadioOption("Standard", value: ShippingMethodID.standard)
                CanonRadioOption("Express", value: ShippingMethodID.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethodID.dawnDelivery)
            }
        }
    }
}

// MARK: - 6. Country picker

private struct Country: Identifiable {
    let code: String
    let name: String
    var id: String { code }
}

struct CountryPickerScreen: View {
    // ISO 3166-1 alpha-2 code of the chosen country, nil before a choice.
    @State private var countryCode: String?

    private static let countries: [Country] = Locale.Region.isoRegions
        .map { region in
            Country(code: region.identifier,
                    name: Locale.current.localizedString(forRegionCode: region.identifier) ?? region.identifier)
        }
        .sorted { $0.name < $1.name }

    var body: some View {
        Form {
            CanonSelect("Country",
                        selection: $countryCode,
                        placeholder: "Select a country",
                        required: true) {
                for country in Self.countries {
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
    @State private var submitted = false

    private var emailValidation: CanonValidation {
        submitted && !Self.isValidEmail(email)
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
            CanonTextArea("Message",
                          text: $message,
                          rows: 6,
                          required: true)
            CanonButton("Send message") {
                submit()
            }
        }
    }

    private func submit() {
        submitted = true
        guard Self.isValidEmail(email) else { return }
        Task { await sendSupportMessage(email: email, message: message) }
    }

    private static func isValidEmail(_ value: String) -> Bool {
        value.range(of: #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#, options: .regularExpression) != nil
    }

    // Stub: replace with the server call that sends the support message.
    private func sendSupportMessage(email: String, message: String) async {}
}

// MARK: - 8. Edit profile overlay

struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""
    @State private var isSaving = false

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
                CanonButton("Save", pending: isSaving, pendingLabel: "Saving") {
                    save()
                }
            }
        }
    }

    private func save() {
        guard !isSaving else { return }
        isSaving = true
        Task {
            await saveProfile(name: name)
            isSaving = false
            isEditing = false
        }
    }

    // Stub: replace with the server call that saves the profile.
    private func saveProfile(name: String) async {}
}
