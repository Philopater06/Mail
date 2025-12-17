package prog2.lab4_mail.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import prog2.lab4_mail.DTO.ContactRequestDto;
import prog2.lab4_mail.entity.Contact;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.ContactRepository; // Assuming you have this
import prog2.lab4_mail.repository.UserRepository;

@Service
public class ContactService {

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private UserRepository userRepository;

    // ADD CONTACT
    public ResponseEntity<?> addContact(Long userId, ContactRequestDto contact) {
        // Check that user exists
        User user = userRepository.findById(userId)
                .orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }
        // Check if contact already exists
        if(contactRepository.existsByUser_UserIdAndEmail(userId, contact.getEmail())){
            return ResponseEntity.ok("This email is already in your contacts.");
        }

        //validate email and make sure user cant add himself
        User u = userRepository.findByEmail(contact.getEmail()).orElse(null);
        if (u == null) {
            return ResponseEntity.badRequest().body("Email not found");
        }
        if(user.equals(u)){
            return ResponseEntity.badRequest().body("You cant add yourself to your contacts.");
        }

        // Add the new contact
//        contact.setUser(user);
        Contact newContact = Contact.builder()
                .user(user)
                .email(contact.getEmail())
                .fullName(contact.getFullName())
                .build();
        contactRepository.save(newContact);
        return ResponseEntity.ok(newContact);
    }

    // GET ALL CONTACTS
    public List<Contact> getUserContacts(Long userId) {
        return contactRepository.findAllByUser_UserId(userId);
    }

    // UPDATE CONTACT
    public ResponseEntity<?> updateContact(Long contactId, ContactRequestDto contactDetails) {
        Contact contact = contactRepository.findById(contactId)
                .orElse(null);
        if (contact == null) {
            return ResponseEntity.badRequest().body("Contact not found");
        }
        //same validations
        User user = userRepository.findByUserId(contact.getUser().getUserId());
        User u = userRepository.findByEmail(contactDetails.getEmail()).orElse(null);
        if (u == null) {
            return ResponseEntity.badRequest().body("Email not found");
        }
        if(user.equals(u)){
            return ResponseEntity.badRequest().body("You cant add yourself to your contacts.");
        }

        contact.setFullName(contactDetails.getFullName());
        contact.setEmail(contactDetails.getEmail());
        contactRepository.save(contact);
        return ResponseEntity.ok(contact);
    }

    // DELETE CONTACT
    public void deleteContact(Long contactId) {
        contactRepository.deleteById(contactId);
    }

    // SEARCH CONTACT
    public List<Contact> searchContacts(Long userId, String query) {
        return contactRepository.findAllByUser_UserId(userId).stream()
                .filter(c -> c.getEmail().contains(query) ||
                        c.getFullName().contains(query))
                .toList();
    }
}