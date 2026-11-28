import CanonUI
import Foundation
import SwiftUI

// MARK: - 1. Notification settings

struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: $pushEnabled)
        }
        .onChange(of: pushEnabled) { newValue in
            Task { await savePushPreference(newValue) }
        }
    }

    /// Stub: replace with the server call that stores the preference.
    func savePushPreference(_ enabled: Bool) async {}
}

// MARK: - 2. Cart quantity

struct CartQuantityScreen: View {
    /// `nil` means the field is empty; a number is only present when the user has typed one.
    @State private var quantity: Double? = 1

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CanonNumberField(
                "Quantity",
                value: $quantity,
                minValue: 1,
                maxValue: 10,
                step: 1,
                description: "Max 10 per order"
            )
        }
        .padding()
    }
}

// MARK: - 3. Sign-up terms

struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showTermsError = false

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreed,
                required: true,
                validation: termsValidation
            )

            CanonButton("Create account") {
                if agreed {
                    showTermsError = false
                    Task { await createAccount() }
                } else {
                    showTermsError = true
                }
            }
        }
        .padding()
    }

    private var termsValidation: CanonValidation {
        showTermsError && !agreed
            ? .invalid(errorMessage: "You must agree to continue")
            : .valid
    }

    /// Stub: replace with the account creation request.
    func createAccount() async {}
}

// MARK: - 4. Message list toolbar

struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    var body: some View {
        NavigationStack {
            List {}
                .toolbar {
                    ToolbarItem(placement: .navigationBarTrailing) {
                        CanonIconButton(
                            Image(systemName: "trash"),
                            accessibilityLabel: "Delete selected messages",
                            pending: isDeleting,
                            action: deleteSelected
                        )
                    }
                }
        }
    }

    private func deleteSelected() {
        // Ignore taps while a delete request is already running.
        guard !isDeleting else { return }
        isDeleting = true
        Task {
            await deleteSelectedMessages()
            isDeleting = false
        }
    }

    /// Stub: replace with the request that deletes the selected messages.
    func deleteSelectedMessages() async {}
}

// MARK: - 5. Shipping method

struct ShippingOrder {
    /// Stable identifier of the chosen shipping method, not its display text.
    var shippingMethodID: String? = nil
}

struct ShippingMethodScreen: View {
    @State private var order = ShippingOrder()

    var body: some View {
        CanonRadioGroup(
            "Shipping method",
            selection: $order.shippingMethodID,
            orientation: .horizontal
        ) {
            CanonRadioOption("Standard", value: "standard")
            CanonRadioOption("Express", value: "express")
            CanonRadioOption("Dawn delivery", value: "dawn-delivery")
        }
        .padding()
    }
}

// MARK: - 6. Country picker

struct CountryPickerScreen: View {
    /// ISO 3166-1 alpha-2 country code, or `nil` before a choice is made.
    @State private var countryCode: String? = nil

    var body: some View {
        CanonSelect(
            "Country",
            selection: $countryCode,
            placeholder: "Select a country"
        ) {
            for country in Self.countries {
                CanonSelectItem(country.name, id: country.code)
            }
        }
        .padding()
    }

    private static let countries: [(code: String, name: String)] = {
        Locale.Region.isoRegions
            .map { $0.identifier }
            .filter { $0.count == 2 }
            .map { code in
                (code: code, name: Locale.current.localizedString(forRegionCode: code) ?? code)
            }
            .sorted { $0.name < $1.name }
    }()
}

// MARK: - 7. Contact form

struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var showEmailError = false

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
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
                showEmailError = !isValidEmail(email)
                if !showEmailError {
                    Task { await sendMessage(email: email, message: message) }
                }
            }
        }
        .padding()
    }

    private var emailValidation: CanonValidation {
        showEmailError && !isValidEmail(email)
            ? .invalid(errorMessage: "Enter a valid email address")
            : .valid
    }

    private func isValidEmail(_ value: String) -> Bool {
        value.range(of: #"^[^@\s]+@[^@\s]+\.[^@\s]+$"#, options: .regularExpression) != nil
    }

    /// Stub: replace with the request that submits the support message.
    func sendMessage(email: String, message: String) async {}
}

// MARK: - 8. Edit profile overlay

struct EditProfileScreen: View {
    @State private var isEditing = false
    @State private var name = ""

    var body: some View {
        VStack {
            CanonButton("Edit profile", variant: .secondary) {
                isEditing = true
            }
            .canonDialog(open: $isEditing, closeOnInteractOutside: false) {
                CanonDialog(
                    title: "Edit profile",
                    description: "Changes are visible to your followers"
                ) {
                    CanonTextField("Name", text: $name)
                } footer: {
                    CanonDialogClose("Cancel")
                    CanonButton("Save") {
                        Task {
                            await saveProfile(name: name)
                            isEditing = false
                        }
                    }
                }
            }
        }
        .padding()
    }

    /// Stub: replace with the request that saves the profile.
    func saveProfile(name: String) async {}
}
