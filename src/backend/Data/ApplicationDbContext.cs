using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using MongoDB.EntityFrameworkCore.Extensions;
using PetLife.Api.Models;

namespace PetLife.Api.Data

{
    public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : IdentityDbContext<User>(options)
    {
        public DbSet<Pet> Pets { get; set; } = null!;
        public DbSet<Treatment> Treatments { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);
            builder.Entity<Pet>().ToCollection("pets");
            builder.Entity<Treatment>().ToCollection("tratamentos");
        }
    }
}
