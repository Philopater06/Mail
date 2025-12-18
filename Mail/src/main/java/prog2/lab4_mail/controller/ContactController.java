package prog2.lab4_mail.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.DTO.ContactRequestDto;
import prog2.lab4_mail.entity.Contact;
import prog2.lab4_mail.Service.ContactService;

import java.util.List;

@RestController
@RequestMapping("/contacts")
@CrossOrigin(origins = "http://localhost:4200")
public class ContactController {

    @Autowired
    private ContactService contactService;

    // Create new contact
    @PostMapping("/add")
    public ResponseEntity<?> createContact(@RequestParam Long userId, @RequestBody ContactRequestDto contact) {
        return contactService.addContact(userId, contact);
    }

    // Get list of contacts for specific user
    @GetMapping("/list")
    public List<Contact> getContacts(@RequestParam Long userId) {
        return contactService.getUserContacts(userId);
    }

    // Update a contact
    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateContact(@PathVariable Long id, @RequestBody ContactRequestDto contactDetails) {
        return contactService.updateContact(id, contactDetails);
    }

    // Delete a contact
    @DeleteMapping("/delete/{id}")
    public String deleteContact(@PathVariable Long id) {
        contactService.deleteContact(id);
        return "Contact deleted successfully";
    }

    // Search contacts
    @GetMapping("/search")
    public List<Contact> search(@RequestParam Long userId, @RequestParam String query) {
        return contactService.searchContacts(userId, query);
    }

    @GetMapping("/sort")
    public List<Contact> sort(@RequestParam Long userId, @RequestParam(defaultValue = "asc") String direction) {
      return contactService.sortContacts(userId, direction);
    }
}
