import SwiftUI

// 1
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    private func savePreference(_ value: Bool) async {
        // stub: persist to server
    }

    var body: some View {
        let binding = Binding<Bool>(
            get: { pushEnabled },
            set: { newValue in
                pushEnabled = newValue
                Task { await savePreference(newValue) }
            }
        )
        Form {
            CanonSwitch("Push notifications", checked: binding)
        }
    }
}

// 2
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        VStack(alignment: .leading) {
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

// 3
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var attemptedSubmit = false

    private func createAccount() {
        // stub: create the account
    }

    var body: some View {
        let showError = attemptedSubmit && !agreed
        VStack(alignment: .leading) {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreed,
                required: true,
                validation: showError ? .invalid(errorMessage: "You must agree to continue") : .valid
            )
            CanonButton("Create account") {
                attemptedSubmit = true
                guard agreed else { return }
                createAccount()
            }
        }
    }
}

// 4
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    private func deleteSelectedMessages() async {
        // stub: network request
    }

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(
                            Image(systemName: "trash"),
                            accessibilityLabel: "Delete selected messages",
                            pending: isDeleting,
                            pendingLabel: "Deleting messages"
                        ) {
                            guard !isDeleting else { return }
                            isDeleting = true
                            Task {
                                await deleteSelectedMessages()
                                isDeleting = false
                            }
                        }
                    }
                }
        }
    }
}

// 5
enum ShippingMethod: String, Hashable {
    case standard
    case express
    case dawn
}

struct ShippingMethodScreen: View {
    @State private var method: ShippingMethod? = nil

    var body: some View {
        CanonRadioGroup(
            "Shipping method",
            selection: $method,
            orientation: .horizontal
        ) {
            CanonRadioOption("Standard", value: ShippingMethod.standard)
            CanonRadioOption("Express", value: ShippingMethod.express)
            CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
        }
    }
}

// 6
struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private static let countries: [(code: String, name: String)] = {
        let locale = Locale(identifier: "en_US")
        return Locale.Region.isoRegions
            .map { $0.identifier }
            .filter { $0.count == 2 }
            .compactMap { code in
                locale.localizedString(forRegionCode: code).map { (code: code, name: $0) }
            }
            .sorted { $0.name < $1.name }
    }()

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
    }
}

// 7
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailInvalid = false

    private func send() {
        // stub: submit the support request
    }

    private func isValidEmail(_ s: String) -> Bool {
        let parts = s.split(separator: "@", omittingEmptySubsequences: false)
        guard parts.count == 2, !parts[0].isEmpty,
              parts[1].contains("."), !parts[1].hasPrefix("."), !parts[1].hasSuffix("."),
              !s.contains(" ") else { return false }
        return true
    }

    var body: some View {
        Form {
            CanonTextField(
                "Email address",
                text: $email,
                type: .email,
                required: true,
                validation: emailInvalid ? .invalid(errorMessage: "Enter a valid email address") : .valid
            )
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Submit") {
                emailInvalid = !isValidEmail(email)
                guard !emailInvalid else { return }
                send()
            }
        }
    }
}

// 8
struct EditProfileScreen: View {
    @State private var showEditor = false
    @State private var name = ""

    private func saveProfile() {
        // stub: save the profile
    }

    var body: some View {
        CanonButton("Edit profile") { showEditor = true }
            .canonDialog(open: $showEditor, closeOnInteractOutside: false) {
                CanonDialog(
                    title: "Edit profile",
                    description: "Changes are visible to your followers",
                    content: {
                        CanonTextField("Name", text: $name)
                    },
                    footer: {
                        CanonButton("Save") {
                            saveProfile()
                            showEditor = false
                        }
                        CanonDialogClose("Close")
                    }
                )
            }
    }
}
